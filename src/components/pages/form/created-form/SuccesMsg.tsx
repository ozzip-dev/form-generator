import { Card, Header } from "@/components/shared";

const SuccesMsg = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-bg-dark">
      <Card className="!px-12 !py-16 sm:!px-36">
        <div className="text-center text-lg font-semibold">
          Dane zostały pomyślnie zapisane
        </div>
      </Card>
    </div>
  );
};

export default SuccesMsg;
