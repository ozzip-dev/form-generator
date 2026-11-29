"use client";

import { addFormFieldAction } from "@/actions/edit-form/addFormFieldAction";
import { Button, Icon } from "@/components/shared";
import { useAutoLoader } from "@/context/LoaderContextProvider";
import {
  useHeaderPublishError,
  usePublishFormErrorSetters,
} from "@/context/PublishFormErrorContextProvider";
import { InputType } from "@/enums";
import { markLastEditFieldForFocus } from "@/lib/edit-form-focus";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { useErrorBoundary } from "react-error-boundary";

type Props = {
  formId: string;
  inputCount: number;
};

const AddFormField = ({ formId, inputCount }: Props) => {
  const { setAddFieldPublishError } = usePublishFormErrorSetters();
  const { error: headerPublishError } = useHeaderPublishError();
  const router = useRouter();
  const { showBoundary } = useErrorBoundary();

  const [isPending, startTransition] = useTransition();
  useAutoLoader(isPending);

  const handleAddField = () => {
    if (!formId) return;

    startTransition(async () => {
      try {
        const result = await addFormFieldAction(formId as string, {
          header: ``,
          type: "text" as InputType,
          validation: {},
          options: [],
        });
        if (result && "validationErrors" in result) return;
        setAddFieldPublishError("");
        markLastEditFieldForFocus(formId);
        router.refresh();
      } catch (err) {
        showBoundary(err);
      }
    });
  };

  return (
    <div className="relative mb-32">
      {headerPublishError && inputCount === 0 && (
        <Icon
          id="addBtn"
          icon="exclamation"
          size={23}
          className="absolute right-4 top-1/2 z-10 -translate-y-1/2 bg-error text-error"
        />
      )}
      <Button
        onClickAction={handleAddField}
        variant="empty-accent"
        className="w-full"
        ariaLabel="Przycisk dodaj pytanie"
      >
        {" "}
        <Icon
          icon="plus-solid-full"
          size={15}
          className="bg-accent group-hover:bg-white"
        />{" "}
        Dodaj pytanie
      </Button>
    </div>
  );
};

export default AddFormField;
