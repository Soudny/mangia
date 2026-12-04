import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NotFoundError } from '../../shared/errors/app-error.js';
import { createRouteTestApp, type RouteTestApp } from '../../shared/testing/create-route-test-app.js';
import { ImagesController } from './images.controller.js';
import { GetImage } from './queries/get-image/get-image.handler.js';

const ID = '0f8fad5b-d9cb-469f-a165-70867728950e';

describe('ImagesController', () => {
  let test: RouteTestApp;

  beforeEach(async () => {
    test = await createRouteTestApp([ImagesController]);
  });

  afterEach(async () => {
    await test.app.close();
  });

  it('serves a stored image to be cached for good', async () => {
    test.execute.query.mockResolvedValue({ body: Buffer.from('webp'), contentType: 'image/webp' });

    const response = await request(test.server).get(`/images/${ID}`);

    expect(test.execute.query).toHaveBeenCalledWith(new GetImage(ID));
    expect(response.status).toBe(200);
    expect(response.headers['content-type']).toBe('image/webp');
    expect(response.headers['cache-control']).toContain('immutable');
  });

  it('answers 404 for an image there is not, and 400 for an id that is not one', async () => {
    test.execute.query.mockRejectedValue(new NotFoundError('Image'));

    const missing = await request(test.server).get(`/images/${ID}`);
    const notAnId = await request(test.server).get('/images/..%2Fsecrets');

    expect(missing.status).toBe(404);
    expect(notAnId.status).toBe(400);
  });

  it('hands an upload to the handler, which checks it is a photo', async () => {
    test.execute.command.mockResolvedValue({ id: ID });

    const response = await request(test.server).post('/images').send({ not: 'an image' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({ id: ID });
  });
});
