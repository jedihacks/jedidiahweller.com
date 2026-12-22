/// <reference types="@cloudflare/workers-types" />
import handler from "vinext/server/app-router-entry";

export default {
  async fetch(...args: Parameters<typeof handler.fetch>) {
    const url = new URL(args[0].url);
    // Redirect before vinext normalizes the route. Keep the original query,
    // including campaign parameters, without taking the destination from it.
    if (url.hostname === "www.jedidiahweller.com") {
      url.protocol = "https:";
      url.host = "jedidiahweller.com";
      url.port = "";
      return Response.redirect(url.href, 308);
    }
    return handler.fetch(...args);
  },
};
