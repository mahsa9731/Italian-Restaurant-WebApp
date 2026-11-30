import { checkout, type CheckoutEnv } from "./checkout";
import { staticAsset } from "./static";

export default {
  fetch(request: Request, env: CheckoutEnv) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) return checkout(request, env, url);
    return staticAsset(request, url);
  },
};
