"use client";

import { publishFormAction } from "@/actions/edit-form/publish-form/publishFormAction";
import { Button } from "@/components/shared";
import { useAutoLoader } from "@/context/LoaderContextProvider";
import { useModal } from "@/context/ModalContextProvider";
import { usePublishFormErrorSetters } from "@/context/PublishFormErrorContextProvider";
import { useUser } from "@/context/UserContextProvider";
import { hasCompleteCommitteeData } from "@/helpers/hasCompleteCommitteeData";
import { FormSerialized } from "@/types/form";
import { startTransition, use, useActionState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  form: FormSerialized;
};

const PublishFormButton = ({ form }: Props) => {
  const { setHeaderPublishError, setAddFieldPublishError } =
    usePublishFormErrorSetters();
  const router = useRouter();
  const { userPromise } = useUser();
  const user = use(userPromise);
  const { openModal } = useModal();

  const areUserDetails = hasCompleteCommitteeData(user);

  const [_, publishForm, isPending] = useActionState(async () => {
    const result = await publishFormAction(form);
    console.log("result", result);
    if (result.success) {
      window.open(result.msg, "_blank");
      router.refresh();
    } else {
      setHeaderPublishError(result);
      setAddFieldPublishError(result.addFieldError);
    }
  }, null);

  const handlePublishForm = () => {
    if (!areUserDetails) {
      window.history.pushState(null, "", "?emptyUserDetails=" + Date.now());
      return;
    }
    startTransition(publishForm);
  };
  useAutoLoader(isPending);
  return (
    <Button
      onClickAction={() =>
        openModal({
          action: handlePublishForm,
          header: (
            <>
              Publikacja formularza zablokuje możliwość jego edycji
              <br />
              oraz zmiany jego adresu.
            </>
          ),
          confirmBtnMessage: "Opublikuj",
        })
      }
      isLoading={isPending}
      className="mb-[18px] w-full"
    >
      Opublikuj
    </Button>
  );
};

export default PublishFormButton;
