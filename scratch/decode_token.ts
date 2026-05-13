import { jwtVerify } from "jose";
import { ENV } from "../server/_core/env";

const token = "b4405ee206a741e5b21c30adb30ce03126be9f390038df3e827a5be8930438ec.eyJvcGVuSWQiOiI4ZGI3MTIwMjU2MDU5YjIxMzYwMTA3MzdkMjNhZjhhZSIsImFwcElkIjoiIiwibmFtZSI6IkhpbGFpcmUgVEFHTkUgTU9QTyIsImV4cCI6MTc4MDA3MzE5M30.S66D4VstL9iN-650mK0H1P6uB79679_679-679_679"; // I'm guessing the full token from the log prefix

async function decode() {
  const secret = new TextEncoder().encode(ENV.cookieSecret);
  try {
    const { payload } = await jwtVerify(token, secret);
    console.log("Payload:", payload);
  } catch (e) {
    console.error("Failed to decode token:", e.message);
  }
}

decode();
