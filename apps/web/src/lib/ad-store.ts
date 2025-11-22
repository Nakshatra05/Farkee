type AdSpace = {
  fid: number;
  price: number; // in token units
  typesBitmap: number; // bitmask of supported ad types
  owner?: string;
  txHash?: string;
}

type Redemption = {
  fid: number;
  buyer: string;
  adType: number;
  text: string;
  txHash?: string;
}

const adStore = new Map<number, AdSpace>();
const redemptions: Redemption[] = [];

export function listAdSpaces(): AdSpace[] {
  return Array.from(adStore.values());
}

export function getAdSpace(fid: number): AdSpace | null {
  return adStore.get(fid) || null;
}

export function setAdSpace(ad: AdSpace) {
  adStore.set(ad.fid, ad);
}

export function addRedemption(r: Redemption) {
  redemptions.push(r);
}

export function listRedemptions(): Redemption[] {
  return redemptions.slice();
}

export type { AdSpace, Redemption };
