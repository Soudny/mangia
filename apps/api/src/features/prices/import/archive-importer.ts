import type pg from 'pg';
import { CHAINS } from '@mangia/contracts/chains';
import type { Db } from '../../../shared/db/db.module.js';
import { ChainAggregator } from '../domain/chain-aggregator.js';
import { withAdvisoryLock } from './advisory-lock.js';
import { latestArchive, type ArchiveInfo } from './archive-list.js';
import { readCsv } from './csv-reader.js';
import { downloadToTemp } from './download-archive.js';
import { PriceArchiveRepository, type LastImport } from './price-archive.repository.js';
import { ZipReader } from './zip-reader.js';

export type ImportLogger = { log(message: string): void; warn(message: string): void };

export type ImportResult =
  | { status: 'imported'; archiveDate: string; chains: number; products: number }
  | { status: 'upToDate'; archiveDate: string }
  | { status: 'busy' }
  | { status: 'noArchive' };

export type ArchiveImporterOptions = { listUrl: string; logger: ImportLogger; fetch?: typeof fetch };

type ArchiveVersion = Pick<ArchiveInfo, 'date' | 'updated'>;

const IMPORT_LOCK_KEY = 72_610_401;

function importedDateIfCurrent(last: LastImport | null, archive: ArchiveInfo): string | null {
  if (!last) return null;
  if (last.archiveDate === archive.date && last.archiveUpdated === archive.updated) return archive.date;
  return last.archiveDate > archive.date ? last.archiveDate : null;
}

export class ArchiveImporter {
  private readonly repository: PriceArchiveRepository;

  constructor(
    private readonly pool: pg.Pool,
    db: Db,
    private readonly options: ArchiveImporterOptions,
  ) {
    this.repository = new PriceArchiveRepository(db);
  }

  async importLatest({ isForced = false }: { isForced?: boolean } = {}): Promise<ImportResult> {
    const archive = await latestArchive(this.options.listUrl, this.options.fetch);
    if (!archive) return { status: 'noArchive' };
    const currentDate = isForced ? null : importedDateIfCurrent(await this.repository.lastImport(), archive);
    if (currentDate) return { status: 'upToDate', archiveDate: currentDate };
    return this.locked(async () => {
      this.options.logger.log(`Downloading price archive ${archive.date}`);
      const file = await downloadToTemp(archive.url);
      try {
        return await this.importZip(file.path, archive);
      } finally {
        await file.cleanup();
      }
    });
  }

  importFile(path: string, date: string): Promise<ImportResult> {
    return this.locked(() => this.importZip(path, { date, updated: null }));
  }

  private async locked(run: () => Promise<ImportResult>): Promise<ImportResult> {
    return (await withAdvisoryLock(this.pool, IMPORT_LOCK_KEY, run)) ?? { status: 'busy' };
  }

  private async importZip(path: string, archive: ArchiveVersion): Promise<ImportResult> {
    const zip = await ZipReader.open(path);
    try {
      let chains = 0;
      for (const { code } of CHAINS) if (await this.importChain(zip, code, archive.date)) chains++;
      const products = await this.repository.rebuildProducts();
      await this.repository.recordImport({ archiveDate: archive.date, archiveUpdated: archive.updated, chains, products });
      this.options.logger.log(`Price archive ${archive.date} imported: ${chains} chains, ${products} products`);
      return { status: 'imported', archiveDate: archive.date, chains, products };
    } finally {
      zip.close();
    }
  }

  private async importChain(zip: ZipReader, chain: string, date: string): Promise<boolean> {
    const productsCsv = `${chain}/products.csv`;
    const pricesCsv = `${chain}/prices.csv`;
    if (!zip.has(productsCsv) || !zip.has(pricesCsv)) {
      this.options.logger.warn(`Price archive ${date} has no data for ${chain}; keeping the previous prices`);
      return false;
    }
    const aggregator = new ChainAggregator(chain, date);
    for await (const row of readCsv(await zip.stream(productsCsv))) aggregator.addProduct(row);
    for await (const row of readCsv(await zip.stream(pricesCsv))) aggregator.addPrice(row);
    if (aggregator.size === 0) {
      this.options.logger.warn(`Price archive ${date} has no usable prices for ${chain}; keeping the previous prices`);
      return false;
    }
    await this.repository.replaceChain(chain, aggregator.rows());
    this.options.logger.log(`Imported ${aggregator.size} products for ${chain}`);
    return true;
  }
}
