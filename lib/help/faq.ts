export type FaqItem = {
  id: string;
  qKey: string;
  aKey: string;
};

export type FaqTopic = {
  id: string;
  titleKey: string;
  items: FaqItem[];
};

export const FAQ_TOPICS: FaqTopic[] = [
  {
    id: "gettingStarted",
    titleKey: "gettingStarted",
    items: [
      { id: "gsCreateAccount", qKey: "gsCreateAccount", aKey: "gsCreateAccount" },
      { id: "gsFree", qKey: "gsFree", aKey: "gsFree" },
      { id: "gsLanguages", qKey: "gsLanguages", aKey: "gsLanguages" },
      { id: "gsMobile", qKey: "gsMobile", aKey: "gsMobile" },
    ],
  },
  {
    id: "listings",
    titleKey: "listings",
    items: [
      { id: "lsTypes", qKey: "lsTypes", aKey: "lsTypes" },
      { id: "lsPost", qKey: "lsPost", aKey: "lsPost" },
      { id: "lsEdit", qKey: "lsEdit", aKey: "lsEdit" },
      { id: "lsPending", qKey: "lsPending", aKey: "lsPending" },
    ],
  },
  {
    id: "buying",
    titleKey: "buying",
    items: [
      { id: "buyContact", qKey: "buyContact", aKey: "buyContact" },
      { id: "buyVerified", qKey: "buyVerified", aKey: "buyVerified" },
      { id: "buyPay", qKey: "buyPay", aKey: "buyPay" },
      { id: "buyFilter", qKey: "buyFilter", aKey: "buyFilter" },
    ],
  },
  {
    id: "selling",
    titleKey: "selling",
    items: [
      { id: "sellTips", qKey: "sellTips", aKey: "sellTips" },
      { id: "sellTiers", qKey: "sellTiers", aKey: "sellTiers" },
      { id: "sellInquiries", qKey: "sellInquiries", aKey: "sellInquiries" },
      { id: "sellPause", qKey: "sellPause", aKey: "sellPause" },
    ],
  },
  {
    id: "accounts",
    titleKey: "accounts",
    items: [
      { id: "accReset", qKey: "accReset", aKey: "accReset" },
      { id: "accSecurity", qKey: "accSecurity", aKey: "accSecurity" },
      { id: "accSuspended", qKey: "accSuspended", aKey: "accSuspended" },
      { id: "accDelete", qKey: "accDelete", aKey: "accDelete" },
    ],
  },
  {
    id: "verification",
    titleKey: "verification",
    items: [
      { id: "verWhat", qKey: "verWhat", aKey: "verWhat" },
      { id: "verHow", qKey: "verHow", aKey: "verHow" },
      { id: "verTiers", qKey: "verTiers", aKey: "verTiers" },
      { id: "verBadge", qKey: "verBadge", aKey: "verBadge" },
    ],
  },
  {
    id: "safety",
    titleKey: "safety",
    items: [
      { id: "safeReport", qKey: "safeReport", aKey: "safeReport" },
      { id: "safeScam", qKey: "safeScam", aKey: "safeScam" },
      { id: "safeData", qKey: "safeData", aKey: "safeData" },
      { id: "safeContact", qKey: "safeContact", aKey: "safeContact" },
    ],
  },
];
