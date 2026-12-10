import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { notFound } from "next/navigation";
import * as rootParams from "next/root-params";
import commonEn from "../messages/en/common.json";
import headerEn from "../messages/en/header.json";
import heroEn from "../messages/en/hero.json";
import authEn from "../messages/en/auth.json";
import productEn from "../messages/en/product.json";
import footerEn from "../messages/en/footer.json";
import homeEn from "../messages/en/home.json";
import listingEn from "../messages/en/listing.json";
import inboxEn from "../messages/en/inbox.json";
import publicProfileEn from "../messages/en/publicProfile.json";
import notFoundEn from "../messages/en/notFound.json";
import legalEn from "../messages/en/legal.json";
import helpEn from "../messages/en/help.json";
import socialEn from "../messages/en/social.json";
import regionsEn from "../messages/en/regions.json";
import commonAm from "../messages/am/common.json";
import headerAm from "../messages/am/header.json";
import heroAm from "../messages/am/hero.json";
import authAm from "../messages/am/auth.json";
import productAm from "../messages/am/product.json";
import footerAm from "../messages/am/footer.json";
import homeAm from "../messages/am/home.json";
import listingAm from "../messages/am/listing.json";
import inboxAm from "../messages/am/inbox.json";
import publicProfileAm from "../messages/am/publicProfile.json";
import notFoundAm from "../messages/am/notFound.json";
import legalAm from "../messages/am/legal.json";
import helpAm from "../messages/am/help.json";
import socialAm from "../messages/am/social.json";
import regionsAm from "../messages/am/regions.json";
import { routing } from "./routing";

const messageFiles = {
  en: { ...commonEn, ...headerEn, ...heroEn, ...authEn, ...productEn, ...footerEn, ...homeEn, ...listingEn, ...inboxEn, ...publicProfileEn, ...notFoundEn, ...legalEn, ...helpEn, ...socialEn, ...regionsEn },
  am: { ...commonAm, ...headerAm, ...heroAm, ...authAm, ...productAm, ...footerAm, ...homeAm, ...listingAm, ...inboxAm, ...publicProfileAm, ...notFoundAm, ...legalAm, ...helpAm, ...socialAm, ...regionsAm },
} as const;

export type Messages = (typeof messageFiles)["en"];

export default getRequestConfig(async ({ locale }) => {
  if (!locale) {
    const paramValue = await rootParams.locale();
    if (hasLocale(routing.locales, paramValue)) {
      locale = paramValue;
    } else {
      notFound();
    }
  }

  return {
    locale,
    messages: messageFiles[locale as keyof typeof messageFiles],
  };
});