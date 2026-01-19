import Image from "next/image";

export default function EmptyStateComponent() {
  return (
    <div className="flex justify-center items-center">
      <Image
        src="/images/empty-result.png"
        alt="Empty Result"
        width={200}
        height={200}
      />
    </div>
  );
}
