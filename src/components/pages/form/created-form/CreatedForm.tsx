"use client";

import { submitFormAction } from "@/actions/form/submitFormAction";
import { Button, Card, FormDescription } from "@/components/shared";
import { useToast } from "@/context/ToastProvider";
import { InputType } from "@/enums";
import { isActive, isTemplate } from "@/helpers/formHelpers";
import { setClientErrors } from "@/helpers/helpers-validation/handleFormErrors";
import {
  isInputSubmittable,
  isInputTypeCheckbox,
} from "@/helpers/inputHelpers";
import { createdFormSchema } from "@/lib/zod-schema/createdFormSchema";
import { FormSerialized } from "@/types/form";
import { FormInput } from "@/types/input";
import { zodResolver } from "@hookform/resolvers/zod";
import { JSX, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";
import CreatedFormAuthor from "./CreatedFormAuthor";
import {
  renderCheckbox,
  RendererParams,
  renderInput,
  renderParagraph,
  renderRadio,
} from "./CreatedFormFields";
import CreatedFormTemplateHeader from "./CreatedFormTemplateHeader";
import CreatedFormTopError from "./CreatedFormTopError";
import CreatedFormTopImage from "./CreatedFormTopImage";
import FieldIndicators from "./FieldIndicators";
import ResultsMode from "./ResultsMode";
import SuccesMsg from "./SuccesMsg";

const defaultValues = (inputs: FormInput[]) => {
  const defaultValues = inputs.reduce((formObject: any, input: FormInput) => {
    const { options, id } = input;

    const checkboxValues = options.reduce((optionsObject: any, option: any) => {
      optionsObject[option.label] = "";
      return optionsObject;
    }, {});

    formObject[id as string] = isInputTypeCheckbox(input) ? checkboxValues : "";

    return formObject;
  }, {});

  return defaultValues;
};

type Props = {
  form: FormSerialized;
  headerFileData?: string;
  authorEmail?: string;
  isPreview?: boolean;
  isTemplatePreview?: boolean;
  isLoggedIn?: boolean;
};

const CreatedForm = (props: Props) => {
  const {
    title,
    templateTitle,
    description,
    inputs,
    displayAuthorEmail,
    resultVisibility,
    state,
    id,
  } = props.form;
  const schema = createdFormSchema(props.form.inputs);
  const { toast } = useToast();
  const [isSuccess, setSuccess] = useState(false);

  const isRequiredInput = inputs.filter(
    ({ required }) => required === true,
  ).length;
  const isUniqueInput = inputs.filter(({ unique }) => unique === true).length;
  const isHiddenInput = inputs.filter(({ hidden }) => hidden === true).length;

  const methods = useForm({
    defaultValues: defaultValues(inputs),
    resolver: zodResolver(schema),
    mode: "all",
  });

  const {
    register,
    formState: { errors, isSubmitting, isValid },
    control,
    handleSubmit,
    reset,
    setError,
  } = methods;

  const onSubmit = async (data: any) => {
    const _id = props.form._id?.toString();
    if (!_id) return;

    try {
      const submittableInputs = inputs.filter(isInputSubmittable);
      const submittableInputIds: string[] = submittableInputs.map(
        ({ id }) => id!,
      );

      for (const key of Object.keys(data)) {
        if (!submittableInputIds.includes(key)) {
          delete data[key];
        }
      }

      const resp = await submitFormAction(_id, data, submittableInputs);

      if (resp && "error" in resp) {
        toast({
          title: resp.error,
          variant: "error",
        });
        return;
      }

      if (resp?.validationErrors) {
        setClientErrors(resp.validationErrors, setError);
        return;
      }

      setSuccess(true);
      reset();
    } catch (_) {
      toast({
        title: "Blad. Sprobuj ponownie",
        variant: "error",
      });
    }
  };

  const handleCleanForm = () => {
    reset();
  };

  const fieldRenderers: Record<
    InputType,
    (ctx: RendererParams) => JSX.Element
  > = {
    [InputType.TEXT]: renderInput,
    [InputType.SUPER_TEXT]: renderInput,
    [InputType.NUMBER]: renderInput,
    [InputType.EMAIL]: renderInput,
    [InputType.DATE]: renderInput,
    [InputType.PESEL]: renderInput,
    [InputType.SINGLE_SELECT]: renderRadio,
    [InputType.CHECKBOX]: renderCheckbox,
    [InputType.PARAGRAPH]: renderParagraph,
  };

  const formFields = inputs
    .sort((a, b) => a.order - b.order)
    .map((input) => {
      const renderer = fieldRenderers[input.type];
      return (
        <Card key={input.id}>
          {renderer({
            input,
            errors,
            register,
            control,
          })}
        </Card>
      );
    });

  const canSubmit = !props.isTemplatePreview && isActive(props.form);

  const hasErrors = Object.keys(errors).length > 0;

  return (
    <>
      {!canSubmit && (
        <CreatedFormTemplateHeader
          title={title}
          templateTitle={templateTitle}
          isTemplate={isTemplate(props.form)}
          isLoggedIn={props.isLoggedIn}
          id={id}
        />
      )}

      <div className="container my-20 !max-w-[800px]">
        <CreatedFormTopError displayInvalidInfo={hasErrors} />

        {isSuccess && <SuccesMsg />}

        {props.headerFileData && (
          <CreatedFormTopImage headerFileData={props.headerFileData} />
        )}

        <Card className="mb-8">
          <h1 className="text-xl">{title}</h1>
          {description && (
            <FormDescription description={description} variant="published" />
          )}

          <FieldIndicators
            isRequiredInput={!!isRequiredInput}
            isUniqueInput={!!isUniqueInput}
            isHiddenInput={!!isHiddenInput}
          />
        </Card>

        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-8 [&_label]:mb-6 [&_label]:pl-0 [&_label]:text-lg [&_label]:font-bold [&_label_span]:text-xs"
          >
            {formFields}

            <div className="mb-6 mt-16 flex flex-col items-center gap-8 sm:flex-row sm:justify-end sm:gap-16">
              <Button
                type="button"
                onClickAction={handleCleanForm}
                className="w-full !bg-white !text-accent hover:!bg-accent hover:!text-white sm:w-fit"
              >
                {" "}
                Wyczyść
              </Button>

              <Button
                disabled={!canSubmit}
                type="submit"
                isLoading={isSubmitting}
                className="w-full sm:w-fit"
              >
                {" "}
                Zatwierdź
              </Button>
            </div>
          </form>
        </FormProvider>
      </div>
      <footer className="flex justify-center pb-40 pt-10 text-xs">
        <div className="container">
          {!props.isTemplatePreview && (
            <ResultsMode resultVisibility={resultVisibility} />
          )}
          {displayAuthorEmail && props.authorEmail && (
            <CreatedFormAuthor authorEmail={props.authorEmail} />
          )}
        </div>
      </footer>
    </>
  );
};

export default CreatedForm;
