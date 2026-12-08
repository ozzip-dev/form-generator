"use client";

import { Button, Icon } from "@/components/shared";
import { useToast } from "@/context/ToastProvider";
import { email } from "better-auth";

type Props = {
  format: "email" | "phone";
};

const formatMap = {
  email: "wstapdoip@ozzip.pl",
  phone: "514 252 205",
};

const CopyContactButton = ({ format }: Props) => {
  const { toast } = useToast();

  const dataFormat = formatMap[format];

  const handleCopy = async (data: string) => {
    try {
      await navigator.clipboard.writeText(data);
      toast({
        title: "Skopiowano",
        description: "Dane zostały skopiowane do schowka.",
        variant: "success",
      });
    } catch (err) {
      console.error("Clipboard error:", err);

      toast({
        title: "Wystąpił błąd",
        description: "Nie udało się skopiować.",
        variant: "error",
      });
    }
  };

  return (
    <Button variant="empty-accent" onClickAction={() => handleCopy(dataFormat)}>
      <div className="flex items-center gap-2">
        {
          <Icon
            icon="copy"
            size={16}
            className="bg-accent group-hover:bg-white"
          />
        }
        <p>Kopiuj</p>
      </div>
    </Button>
  );
};

export default CopyContactButton;
