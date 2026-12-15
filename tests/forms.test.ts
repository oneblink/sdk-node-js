import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest'
import querystring from 'querystring'
import { URL } from 'url'

describe('Forms SDK Class', () => {
  const getFormsSdk = async () => {
    const OneBlinkSDK = await import('../src/oneblink')
    return new OneBlinkSDK.Forms({
      accessKey: '123',
      secretKey: 'abc',
    })
  }

  describe('generateFormUrl()', () => {
    beforeEach(() => {
      vi.doMock('../src/lib/one-blink-api', () => ({
        default: class {
          accessKey: string
          secretKey: string
          constructor(accessKey: string, secretKey: string) {
            this.accessKey = accessKey
            this.secretKey = secretKey
          }

          generateBearerToken() {
            return ''
          }

          getRequest(path: string) {
            if (path === '/forms/1') {
              return Promise.resolve({
                id: 1,
                name: 'Emptiness',
                formsAppIds: [1, 2],
              })
            } else {
              return Promise.resolve({
                id: 1,
                name: 'appname',
                hostname: 'orgname-appname.apps.oneblink.io',
                slug: 'appname',
              })
            }
          }
        },
      }))
    })

    afterEach(() => {
      vi.clearAllMocks()
      vi.resetModules()
    })

    test('should reject with correct validation errors for "formId"', async () => {
      const forms = await getFormsSdk()
      return expect(
        forms.generateFormUrl({
          // @ts-expect-error test invalid values
          formId: 'asdf',
        }),
      ).rejects.toThrow('Must supply "formId" as a number')
    })

    test('should reject with correct validation errors for "externalId"', async () => {
      const forms = await getFormsSdk()
      return expect(
        forms.generateFormUrl({
          formId: 1,
          // @ts-expect-error test invalid values
          externalId: 1,
        }),
      ).rejects.toThrow('Must supply "externalId" as a string or not at all')
    })

    test('should reject with correct validation errors for "formsAppId"', async () => {
      const forms = await getFormsSdk()
      return expect(
        forms.generateFormUrl({
          formId: 1,
          // @ts-expect-error test invalid values
          formsAppId: 'abc',
        }),
      ).rejects.toThrow('Must supply "formsAppId" as a number or not at all')
    })

    test('should generate url and expiry with external id', async () => {
      const forms = await getFormsSdk()
      const result = await forms.generateFormUrl({
        formId: 1,
        externalId: 'blah blah',
      })

      expect(new Date(result.expiry)).toBeInstanceOf(Date)

      const parsedUrl = new URL(result.formUrl)
      expect(parsedUrl.protocol).toBe('https:')
      expect(parsedUrl.hostname).toBe('orgname-appname.apps.oneblink.io')
      expect(parsedUrl.pathname).toBe('/forms/1')

      // need to remove the ? from the query string
      const search = parsedUrl.search.slice(1)
      const searchParams = querystring.parse(search)
      expect(searchParams.access_key).toBeDefined()
      expect(searchParams.externalId).toBe('blah blah')
    })

    test('should generate url and expiry without external id', async () => {
      const forms = await getFormsSdk()
      const result = await forms.generateFormUrl({ formId: 1 })

      const parsedUrl = new URL(result.formUrl)
      expect(parsedUrl.protocol).toBe('https:')
      expect(parsedUrl.hostname).toBe('orgname-appname.apps.oneblink.io')
      expect(parsedUrl.pathname).toBe('/forms/1')

      // need to remove the ? from the query string
      const search = parsedUrl.search.slice(1)
      const searchParams = querystring.parse(search)
      expect(searchParams.access_key).toBeDefined()
      expect(searchParams.externalId).toBeUndefined()
    })
  })

  describe('getSubmissionData()', () => {
    describe('should reject with correct validation errors for', () => {
      test('"formId"', async () => {
        const forms = await getFormsSdk()
        return expect(
          // @ts-expect-error test invalid values
          forms.getSubmissionData(),
        ).rejects.toThrow('Must supply "formId" as a number')
      })

      test('"submissionId"', async () => {
        const forms = await getFormsSdk()
        return expect(
          // @ts-expect-error test invalid values
          forms.getSubmissionData({ formId: 1 }),
        ).rejects.toThrow('Must supply "submissionId" as a string')
      })

      test('"versionId"', async () => {
        const forms = await getFormsSdk()
        return expect(
          forms.getSubmissionData({
            formId: 1,
            submissionId: '123',
            // @ts-expect-error test invalid values
            versionId: 1,
          }),
        ).rejects.toThrow('Must supply "versionId" as a string')
      })
    })
  })

  describe('getSubmissionDataAsSubmitted()', () => {
    describe('should reject with correct validation errors for', () => {
      test('"formId"', async () => {
        const forms = await getFormsSdk()
        return expect(
          // @ts-expect-error test invalid values
          forms.getSubmissionDataAsSubmitted(),
        ).rejects.toThrow('Must supply "formId" as a number')
      })

      test('"submissionId"', async () => {
        const forms = await getFormsSdk()
        return expect(
          // @ts-expect-error test invalid values
          forms.getSubmissionDataAsSubmitted(1),
        ).rejects.toThrow('Must supply "submissionId" as a string')
      })
    })
  })

  describe('getSubmissionDataDraft()', () => {
    describe('should reject with correct validation errors for', () => {
      test('"formSubmissionDraftVersionId"', async () => {
        const forms = await getFormsSdk()
        return expect(
          // @ts-expect-error test invalid values
          forms.getSubmissionDataDraft(),
        ).rejects.toThrow(
          'Must supply "formSubmissionDraftVersionId" as a string',
        )
      })
    })
  })

  describe('generateSubmissionDataUrl()', () => {
    describe('should reject with correct validation errors for', () => {
      test('"formId"', async () => {
        const forms = await getFormsSdk()
        return expect(
          // @ts-expect-error test invalid values
          forms.generateSubmissionDataUrl(),
        ).rejects.toThrow('Must supply "formId" as a number')
      })

      test('"submissionId"', async () => {
        const forms = await getFormsSdk()
        return expect(
          // @ts-expect-error test invalid values
          forms.generateSubmissionDataUrl(1),
        ).rejects.toThrow('Must supply "submissionId" as a string')
      })

      test('"expiryInSeconds"', async () => {
        const forms = await getFormsSdk()
        return expect(
          // @ts-expect-error test invalid values
          forms.generateSubmissionDataUrl(1, '123'),
        ).rejects.toThrow('Must supply "expiryInSeconds" as a number')
      })

      test('minimum "expiryInSeconds"', async () => {
        const forms = await getFormsSdk()
        return expect(
          forms.generateSubmissionDataUrl(1, '123', 600),
        ).rejects.toThrow(
          '"expiryInSeconds" must be greater than or equal to 900',
        )
      })
    })
  })

  describe('getForm()', () => {
    describe('should reject with correct validation errors for', () => {
      test('"formId"', async () => {
        const forms = await getFormsSdk()
        const promise = forms.getForm(
          // @ts-expect-error Intentionally passing a string here instead of a number
          '123',
        )
        return expect(promise).rejects.toThrow(
          'Must supply "formId" as a number',
        )
      })
    })
  })

  describe('searchSubmissions()', () => {
    const searchRequestMock = vi.fn()

    beforeEach(() => {
      vi.resetModules()
      searchRequestMock.mockResolvedValue({
        formSubmissionMeta: [],
        meta: { limit: 100, offset: 0 },
      })
      vi.doMock('../src/lib/one-blink-api', () => ({
        default: class {
          searchRequest(...args: unknown[]) {
            return searchRequestMock(...args)
          }
        },
      }))
    })

    afterEach(() => {
      vi.clearAllMocks()
      vi.resetModules()
    })

    test('should pass isArchived when provided as true', async () => {
      const forms = await getFormsSdk()
      await forms.searchSubmissions({
        formId: 1,
        isArchived: true,
      })

      expect(searchRequestMock).toHaveBeenCalledWith('/form-submission-meta', {
        formId: 1,
        isArchived: true,
        offset: 0,
        limit: undefined,
      })
    })

    test('should pass isArchived when provided as false', async () => {
      const forms = await getFormsSdk()
      await forms.searchSubmissions({
        formId: 1,
        isArchived: false,
      })

      expect(searchRequestMock).toHaveBeenCalledWith('/form-submission-meta', {
        formId: 1,
        isArchived: false,
        offset: 0,
        limit: undefined,
      })
    })

    test('should omit isArchived when not provided', async () => {
      const forms = await getFormsSdk()
      await forms.searchSubmissions({
        formId: 1,
      })

      expect(searchRequestMock).toHaveBeenCalledWith('/form-submission-meta', {
        formId: 1,
        offset: 0,
        limit: undefined,
      })
    })
  })
})
