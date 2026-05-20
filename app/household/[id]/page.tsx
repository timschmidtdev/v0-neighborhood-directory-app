import { HouseholdDetail } from "@/components/directory/household-detail";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function HouseholdPage({ params }: Props) {
  const { id } = await params;
  return <HouseholdDetail householdId={id} />;
}
