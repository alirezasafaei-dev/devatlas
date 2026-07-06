export type HttpClientNextOptions = {
  revalidate?: number | false;
  tags?: string[];
};

type HttpRequestInit = RequestInit & {
  next?: HttpClientNextOptions;
};

export interface HttpClientConfig {
  baseUrl: string;
  defaultHeaders?: Record<string, string>;
  defaultNext?: HttpClientNextOptions;
}

export class HttpClient {
  private baseUrl: string;
  private defaultHeaders: Record<string, string>;
  private defaultNext?: HttpClientNextOptions;

  constructor(config: HttpClientConfig) {
    this.baseUrl = config.baseUrl;
    this.defaultHeaders = config.defaultHeaders ?? {
      "Content-Type": "application/json",
    };
    this.defaultNext = config.defaultNext;
  }

  async request<T>(path: string, options: HttpRequestInit = {}): Promise<T> {
    const { next, ...fetchOptions } = options;
    const response = await fetch(`${this.baseUrl}${path}`, {
      ...fetchOptions,
      headers: {
        ...this.defaultHeaders,
        ...(fetchOptions.headers ?? {}),
      },
      next: next ?? this.defaultNext,
    } as HttpRequestInit);

    if (!response.ok) {
      const text = await response.text().catch(() => "");
      throw new Error(`API error ${response.status}: ${text}`);
    }

    const data: unknown = await response.json();
    return data as T;
  }
}
