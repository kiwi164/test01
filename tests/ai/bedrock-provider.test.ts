import { beforeEach, describe, expect, it, vi } from 'vitest';

const bedrockMock = vi.hoisted(() => ({
  languageModel: vi.fn((modelId: string) => ({ endpoint: 'bedrock', modelId })),
  createAmazonBedrock: vi.fn(),
  fromNodeProviderChain: vi.fn(),
}));

vi.mock('@ai-sdk/amazon-bedrock', () => ({
  createAmazonBedrock: bedrockMock.createAmazonBedrock,
}));

vi.mock('@aws-sdk/credential-providers', () => ({
  fromNodeProviderChain: bedrockMock.fromNodeProviderChain,
}));

import { getModel, getModelInfo, getProvider, isProviderKeyRequired } from '@/lib/ai/providers';

describe('Bedrock provider defaults', () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    bedrockMock.languageModel.mockClear();
    bedrockMock.createAmazonBedrock.mockReset();
    bedrockMock.createAmazonBedrock.mockReturnValue(bedrockMock.languageModel);
    bedrockMock.fromNodeProviderChain.mockReset();
    bedrockMock.fromNodeProviderChain.mockReturnValue(async () => ({
      accessKeyId: 'AKIA_TEST',
      secretAccessKey: 'secret',
      sessionToken: 'token',
    }));
  });

  it('registers Bedrock as a built-in keyless LLM provider', () => {
    expect(getProvider('bedrock')).toMatchObject({
      id: 'bedrock',
      name: 'Amazon Bedrock',
      type: 'bedrock',
      requiresApiKey: false,
    });
    expect(isProviderKeyRequired('bedrock')).toBe(false);
    expect(getModelInfo('bedrock', 'us.anthropic.claude-sonnet-4-6')).toMatchObject({
      id: 'us.anthropic.claude-sonnet-4-6',
      name: 'Claude Sonnet 4.6 (Bedrock)',
      capabilities: {
        streaming: true,
        tools: true,
        vision: true,
      },
    });
  });

  it('creates a Bedrock language model with the AWS credential provider chain', async () => {
    vi.stubEnv('BEDROCK_REGION', 'us-west-2');

    const { model } = getModel({
      providerId: 'bedrock',
      modelId: 'us.anthropic.claude-sonnet-4-6',
      apiKey: '',
    });

    expect(bedrockMock.createAmazonBedrock).toHaveBeenCalledWith(
      expect.objectContaining({
        region: 'us-west-2',
        apiKey: undefined,
        credentialProvider: expect.any(Function),
      }),
    );
    expect(bedrockMock.languageModel).toHaveBeenCalledWith('us.anthropic.claude-sonnet-4-6');
    expect(model).toEqual({
      endpoint: 'bedrock',
      modelId: 'us.anthropic.claude-sonnet-4-6',
    });

    const options = bedrockMock.createAmazonBedrock.mock.calls[0]?.[0] as {
      credentialProvider: () => Promise<{
        accessKeyId: string;
        secretAccessKey: string;
        sessionToken?: string;
      }>;
    };
    await expect(options.credentialProvider()).resolves.toEqual({
      accessKeyId: 'AKIA_TEST',
      secretAccessKey: 'secret',
      sessionToken: 'token',
    });
    expect(bedrockMock.fromNodeProviderChain).toHaveBeenCalled();
  });

  it('passes a Bedrock bearer token when an API key is configured', () => {
    getModel({
      providerId: 'bedrock',
      modelId: 'us.anthropic.claude-opus-4-7',
      apiKey: 'bedrock-bearer',
    });

    expect(bedrockMock.createAmazonBedrock).toHaveBeenCalledWith(
      expect.objectContaining({
        apiKey: 'bedrock-bearer',
      }),
    );
  });
});
