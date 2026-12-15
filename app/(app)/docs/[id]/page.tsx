import { DocumentEditor } from "@/components/editor/DocumentEditor";

export default async function DocPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <DocumentEditor id={id} />;
}
