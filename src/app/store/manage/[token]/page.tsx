
import StoreManager from "./StoreManager";

export default async function StoreManagePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  return <StoreManager token={token} />;
}
