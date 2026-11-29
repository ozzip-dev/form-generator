"use client";

import { disableFormAction } from "@/actions/form/disableFormAction";
import { Button, Icon } from "@/components/shared";
import { useLoader } from "@/context/LoaderContextProvider";
import { Toast, useToast } from "@/context/ToastProvider";
import { Dispatch, SetStateAction, useRef } from "react";
import TextEditor from "./text-editor/TextEditor";

type Props = {
  formId: string;
  setIsEditorOpen: Dispatch<SetStateAction<boolean>>;
};

const CloseFormEditor = ({ formId, setIsEditorOpen }: Props) => {
  const editorContentRef = useRef<string>("");
  const { setLoading } = useLoader();
  const { toast } = useToast();

  const handleCancel = () => {
    setIsEditorOpen(false);
    editorContentRef.current = "";
  };

  const errorToast: Omit<Toast, "id"> = {
    title: "Błąd",
    description: "Nie udało się zamknąć publikacji formularza.",
    variant: "error",
  };

  const successToast: Omit<Toast, "id"> = {
    title: "Sukces!",
    description: "Publikacja formularza zamknięta",
    variant: "success",
  };

  return (
    <>
      <div className="w-full">
        <h3 className="mb-2 font-extrabold">Zamknąć publikację formularza?</h3>
        <p className="text-sm text-font-light">
          {" "}
          Formularz przestanie być aktywny i użytkownicy nie będą mogli
          przesyłać odpowiedzi. Zapisane wyniki będą wciąż dostępne (do czasu
          usunięcia formularza).
        </p>

        <p className="my-2 text-sm text-font-light">
          Komunikat pod adresem formularza (opcjonalnie).
        </p>
        <TextEditor
          formId={formId}
          placeholder=""
          onContentUpdate={(content) => {
            editorContentRef.current = content;
          }}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="primary-rounded"
          className="h-fit !bg-white !text-accent"
          onClickAction={handleCancel}
        >
          Anuluj
        </Button>
        <Button
          type="button"
          variant="primary-rounded"
          className="h-fit"
          onClickAction={async () => {
            setLoading("fullscreen", true);
            setIsEditorOpen(false);
            try {
              const result = await disableFormAction(
                formId,
                editorContentRef.current,
              );
              if ("validationErrors" in result) {
                toast(errorToast);
              } else toast(successToast);
            } catch {
              toast(errorToast);
            } finally {
              setLoading("fullscreen", false);
            }
          }}
        >
          <div className="flex items-center gap-2">
            {
              <Icon
                icon="lock"
                size={16}
                className="bg-white group-hover:bg-accent"
              />
            }
            <p>Zamknij publikację</p>
          </div>
        </Button>
      </div>
    </>
  );
};

export default CloseFormEditor;
