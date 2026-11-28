"use client";

import { setAliasUrlAction } from "@/actions/edit-form/publish-form/setAliasUrlAction";
import { InfoIcon, InputFields } from "@/components/shared";
import { useAutoLoader } from "@/context/LoaderContextProvider";
import { useEditForm } from "@/hooks/useEditForm";
import {
  setAliasSchema,
  SetAliasSchema,
} from "@/lib/zod-schema/setAliasSchema";
import { FormSerialized } from "@/types/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import RemoveAliasButton from "./RemoveAliasButton";
import { InputData, InputType } from "@/enums";

const dataInputUrl: InputData[] = [
  {
    name: "url",
    label: "",
    placeholder: "Alias",
    type: InputType.TEXT,
  },
];

export default function AliasUrlForm(form: FormSerialized) {
  const {
    register,
    formState: { errors },
    setError,
    trigger,
    reset,
  } = useForm<SetAliasSchema>({
    resolver: zodResolver(setAliasSchema),
    defaultValues: { url: form.url ? form.url : "" },
    mode: "all",
  });

  const { handleEdit: handleEditLabel, isLoading: isLoadingLabel } =
    useEditForm({
      formId: form._id!,
      trigger,
      action: setAliasUrlAction,
      mode: "formHeader",
      setError,
    });

  const isAnyLoading = [...Object.values(isLoadingLabel ?? {})].some(Boolean);
  useAutoLoader(isAnyLoading, "small");

  useEffect(() => {
    reset({ url: form.url ? form.url : "" });
  }, [reset, form.url, form._id]);

  return (
    <form>
      <div className="w-full">
        <label
          htmlFor="url"
          className="block pb-1 transition-colors duration-200 group-focus-within:text-accent"
        >
          Edytuj adres formularza
          <span className="inline-flex align-super text-sm"></span>
        </label>
        <div className="flex items-start justify-between [&>div:first-child]:w-full">
          <InputFields
            inputsData={dataInputUrl}
            register={register}
            errorMsg={errors}
            onChange={handleEditLabel}
          />

          <div className="pt-4">
            <InfoIcon>
              <div>
                Domyślnie formularz zostanie opublikowany pod adresem /
                {form._id}.
              </div>
              <div>
                Jeśli chcesz utworzyć swój własny adres, wpisz go tutaj, np.
                &#34;moja-ankieta&#34; utworzy formularz pod adresem
                /moja-ankieta.
              </div>
            </InfoIcon>
          </div>
        </div>

        {form.url && <RemoveAliasButton form={form} />}
      </div>
    </form>
  );
}
