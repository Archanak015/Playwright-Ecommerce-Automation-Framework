import { test, expect } from '../../fixtures/test.fixture.js';
import { HTTP_STATUS, TIMEOUTS } from '../../config/constants.js';
import { AssertionHelper } from '../../utils/AssertionHelper.js';
import { FileUtil } from '../../utils/FileUtil.js';
import { RandomData } from '../../utils/RandomData.js';

const apiPayloads = FileUtil.readJson('test-data/apiPayloads.json');
const schemas = FileUtil.readJson('test-data/schemas.json');
const negativeData = FileUtil.readJson('test-data/negativeData.json');

test.describe('REST API Automation Suite', { tag: ['@api', '@regression'] }, () => {
  test(
    'GET - Fetch posts collection and validate status, headers, latency, and schema',
    { tag: ['@smoke', '@sanity'] },
    async ({ apiHelper }) => {
      const response = await apiHelper.get(apiPayloads.endpoints.posts);

      AssertionHelper.assertHttpStatus(response.status, HTTP_STATUS.OK);
      expect(response.headers['content-type']).toContain(apiPayloads.expectedHeaders.contentType);
      AssertionHelper.assertResponseTimeWithin(
        response.responseTimeMs,
        TIMEOUTS.API_RESPONSE_MAX_MS
      );
      expect(Array.isArray(response.body)).toBe(true);

      AssertionHelper.assertSchemaValid(apiHelper.validateSchema(schemas.postList, response.body));
    }
  );

  test(
    'GET - Fetch single post and validate body fields and JSON schema',
    { tag: ['@sanity'] },
    async ({ apiHelper }) => {
      const response = await apiHelper.get(apiPayloads.endpoints.singlePost);

      AssertionHelper.assertHttpStatus(response.status, HTTP_STATUS.OK);
      expect(response.headers['content-type']).toContain(apiPayloads.expectedHeaders.contentType);
      AssertionHelper.assertResponseTimeWithin(
        response.responseTimeMs,
        TIMEOUTS.API_RESPONSE_MAX_MS
      );
      expect(response.body.id).toBe(1);

      AssertionHelper.assertSchemaValid(apiHelper.validateSchema(schemas.post, response.body));
    }
  );

  test('GET - Non-existent resource returns 404 Not Found', async ({ apiHelper }) => {
    const response = await apiHelper.get(negativeData.api.nonExistentPost);

    AssertionHelper.assertHttpStatus(response.status, HTTP_STATUS.NOT_FOUND);
    AssertionHelper.assertResponseTimeWithin(response.responseTimeMs, TIMEOUTS.API_RESPONSE_MAX_MS);
  });

  test(
    'POST - Create a new post resource and validate response payload and schema',
    { tag: ['@smoke'] },
    async ({ apiHelper }) => {
      const dynamicPayload = RandomData.generateApiPostPayload(
        apiPayloads.createPostPayload.userId
      );
      const response = await apiHelper.post(apiPayloads.endpoints.posts, dynamicPayload);

      AssertionHelper.assertHttpStatus(response.status, HTTP_STATUS.CREATED);
      expect(response.headers['content-type']).toContain(apiPayloads.expectedHeaders.contentType);
      AssertionHelper.assertResponseTimeWithin(
        response.responseTimeMs,
        TIMEOUTS.API_RESPONSE_MAX_MS
      );
      expect(response.body.title).toBe(dynamicPayload.title);
      expect(response.body.body).toBe(dynamicPayload.body);
      expect(response.body.userId).toBe(dynamicPayload.userId);

      AssertionHelper.assertSchemaValid(apiHelper.validateSchema(schemas.post, response.body));
    }
  );

  test('PUT - Update an existing post and verify updated payload', async ({ apiHelper }) => {
    const payload = apiPayloads.updatePostPayload;
    const response = await apiHelper.put(apiPayloads.endpoints.singlePost, payload);

    AssertionHelper.assertHttpStatus(response.status, HTTP_STATUS.OK);
    expect(response.headers['content-type']).toContain(apiPayloads.expectedHeaders.contentType);
    AssertionHelper.assertResponseTimeWithin(response.responseTimeMs, TIMEOUTS.API_RESPONSE_MAX_MS);
    expect(response.body).toMatchObject(payload);

    AssertionHelper.assertSchemaValid(apiHelper.validateSchema(schemas.post, response.body));
  });

  test('DELETE - Delete an existing post and validate status code and latency', async ({
    apiHelper
  }) => {
    const response = await apiHelper.delete(apiPayloads.endpoints.singlePost);

    AssertionHelper.assertHttpStatus(response.status, [HTTP_STATUS.OK, HTTP_STATUS.NO_CONTENT]);
    AssertionHelper.assertResponseTimeWithin(response.responseTimeMs, TIMEOUTS.API_RESPONSE_MAX_MS);
  });
});
