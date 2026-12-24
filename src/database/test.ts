import { createWallet, getWallets } from "../service/wallet.service";

export async function testDatabase() {
  await createWallet({
    name: "MTN Mobile Money",
    type: "mobile_money",
    provider: "MTN",
    balance: 150000,
  });

  const result = await getWallets();

  console.log("Saved wallets:", result);
}