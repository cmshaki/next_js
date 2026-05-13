import { getAccessToken } from "@/lib/auth";

export default class ApiProxy {
  static async getHeaders(requireAuth: boolean = false): Promise<HeadersInit> {
    const headers: HeadersInit = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (!requireAuth) {
      return headers;
    }
    const authToken = await getAccessToken();
    if (authToken && requireAuth) {
      headers["Authorization"] = `Bearer ${authToken}`;
    }
    return headers;
  }

  static async handleFetch(endpoint: string, requestOptions: object) {
    let data = {},
      status = 500;
    try {
      const response = await fetch(endpoint, requestOptions);
      data = await response.json();
      status = response.status;
    } catch (error) {
      data = { message: "Can't react the API server", error };
      status = 500;
    }
    return { data, status };
  }
  static async post(endpoint: string, body: object, requireAuth: boolean) {
    const headers = await this.getHeaders(requireAuth);
    const jsonData = JSON.stringify(body);
    const requestOptions = {
      method: "POST",
      headers,
      body: jsonData,
    };
    return await this.handleFetch(endpoint, requestOptions);
  }

  static async get(endpoint: string, requireAuth: boolean) {
    const headers = await this.getHeaders(requireAuth);
    const requestOptions = {
      method: "GET",
      headers,
    };
    return await this.handleFetch(endpoint, requestOptions);
  }
}
