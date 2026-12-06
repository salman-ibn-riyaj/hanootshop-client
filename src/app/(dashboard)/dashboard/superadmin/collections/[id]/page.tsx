import { CollectionDetailPage } from "@/components/dashboard/pages/collection-detail-page";

export default async function SuperadminCollectionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <CollectionDetailPage collectionId={id} />;
}
