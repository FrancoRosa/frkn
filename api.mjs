import path from "path";
import puppeteer from "puppeteer";
import { xmlParser } from "./helpers.mjs";
import settings from "./settings.json" with { type: "json" };

const POLL_FREC = 300;

const fetchTanks = async (email) => {
  const browser = await puppeteer.launch({
    headless: true,
    executablePath: "/usr/bin/chromium",
  });
  const page = await browser.newPage();

  page.on("response", async (res) => {
    const url = res.url();
    const ct = res.headers()["content-type"] || "";
    if (ct.includes("text/xml")) {
      const filename = path.basename(url.split("?")[0]);
      if (filename.includes("cgi")) {
        const body = await res.text();
        xmlParser(body, email);
      }
    }
  });

  await page.goto(settings.endpoint, {
    waitUntil: "networkidle2",
  });

  await browser.close();
};

setInterval(() => {
  const now = new Date();
  const time = now.toLocaleTimeString();
  const timestamp = parseInt(now.getTime() / 1000);

  if (settings.email_time.join(" ").includes(time)) {
    console.log(now.toLocaleString("sv"), "... email");
    fetchTanks(true);
  }

  if (timestamp % POLL_FREC === 0) {
    console.log(now.toLocaleString("sv"), "... poll");
    fetchTanks();
  }
}, 1000);

console.log(new Date().toLocaleString("sv"), "... start");
