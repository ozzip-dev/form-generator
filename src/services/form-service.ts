import { v4 as uuidv4 } from "uuid";
import { FormResultVisibility, FormType } from "@/enums/form";
import {
  db,
  deleteById,
  find,
  findById,
  findOne,
  insert,
  update,
  updateById,
} from "@/lib/mongo";
import { Form, FormSerialized, FormState } from "@/types/form";
import { FormInput } from "@/types/input";
import { Db, ObjectId, WithId } from "mongodb";
import { cache } from "react";
import { redirect } from "next/navigation";
import { serializeFile, serializeForm } from "@/lib/serialize-utils";
import { getUserById, requireUser } from "./user-service";
import { isUserAuthor, maxFormCount } from "@/helpers/formHelpers";
import { getFileById, removeFile } from "./file-service";
import { File } from "@/types/file";
import { TemplateFormId } from "@/lib/mongo/models";
import { makeId } from "@/lib/utils";

export const getForm = cache(
  async (formId: string): Promise<FormSerialized> => {
    await requireUser();

    const form: Form | null = await findById<Form>(
      db,
      "form",
      new ObjectId(formId),
    );

    if (!form) {
      console.error(`Form not found: ${formId}`);
      // TODO: przemyśleć dashbaord
      // redirect("/dashboard");
      redirect("/forms/list");
    }

    return serializeForm(form);
  },
);

export async function formHasInputWithId(
  db: Db,
  formId: ObjectId,
  inputId: string,
): Promise<boolean> {
  const form = await findById<Form>(db, "form", formId);
  if (!form) return false;
  return form.inputs.some(({ id }) => id === inputId);
}

export const getLimitedFormCount = async (): Promise<number> => {
  const user = await requireUser();

  const formsCount = await db.collection("form").countDocuments({
    createdBy: new ObjectId(user.id),
    state: {
      $in: ["active", "draft"],
    },
  });

  return formsCount || 0;
};

export const hasReachedFormLimit = async (
  userId: ObjectId,
): Promise<boolean> => {
  const formsCount = await getLimitedFormCount();

  return formsCount >= maxFormCount;
};

export async function createDraft(
  db: Db,
  userId: ObjectId,
  inputs: FormInput[] = [],
  title?: string,
  description?: string,
  type?: FormType | "",
  resultVisibility?: FormResultVisibility | "",
  headerFileId?: string,
  displayAuthorEmail?: boolean,
): Promise<ObjectId> {
  const now: Date = new Date();
  if (headerFileId) {
    try {
      await getFileById(headerFileId);
    } catch (e) {
      headerFileId = undefined;
    }
  }
  const insertData: Form = {
    createdBy: userId,
    createdAt: now,
    updatedAt: now,
    title,
    description,
    inputs,
    state: "draft",
    type: type || "",
    resultVisibility: resultVisibility || "",
    headerFileId,
    displayAuthorEmail,
  };

  const { insertedId } = await insert<Form>(db, "form", insertData);

  return insertedId;
}

export async function getFormTemplates(): Promise<Form[]> {
  const forms = await find<Form>(db, "form", { state: "template" });

  const sortOrder = Object.values(TemplateFormId);

  const sortedTemplateForms = [...forms].sort(
    (a, b) =>
      sortOrder.indexOf(a.id as TemplateFormId) -
      sortOrder.indexOf(b.id as TemplateFormId),
  );

  return sortedTemplateForms;
}

export async function updateForm(
  db: Db,
  formId: ObjectId,
  updates: { title?: string; description?: string; type?: FormType },
): Promise<WithId<Form> | null> {
  return await updateById<Form>(db, "form", formId, {
    $set: {
      ...updates,
      updatedAt: new Date(),
    },
  });
}

async function setFormState(
  db: Db,
  formId: string,
  state: FormState,
  updateObj: Record<string, any> = {},
): Promise<void> {
  await updateById<Form>(db, "form", new ObjectId(formId), {
    $set: {
      state,
      updatedAt: new Date(),
      ...updateObj,
    },
  });
}

export async function publishForm(db: Db, formId: string): Promise<void> {
  await setFormState(db, formId, "active");
}

export async function setFormDisabled(
  db: Db,
  formId: string,
  disabledText: string,
): Promise<void> {
  const updateObj = { disabledText };
  await setFormState(db, formId, "disabled", updateObj);
}

export async function getFormBySlug(
  db: Db,
  slug: string,
): Promise<Form | null> {
  /* first look for form with url as slug */
  const formByUrl = await findOne<Form>(db, "form", {
    url: slug,
  });
  if (formByUrl) return formByUrl;

  /* if no form is found, query by id */
  try {
    return findById<Form>(db, "form", new ObjectId(slug));
  } catch (e) {
    return null;
  }
}

export async function setAliasUrl(
  db: Db,
  formId: string,
  url: string,
): Promise<void> {
  const form = await getFormBySlug(db, url);
  const formIdObj = new ObjectId(formId);
  if (form)
    throw new Error(`Formularz o ID lub ścieżce "${url}" już istnieje.`);

  await updateById<Form>(db, "form", formIdObj, {
    $set: {
      url,
      updatedAt: new Date(),
    },
  });
}

export async function removeAliasUrl(db: Db, formId: string): Promise<void> {
  const form = await getFormById(formId);
  const formIdObj = new ObjectId(formId);

  if (!form) throw new Error(`Błąd ładowania formularza`);

  await updateById<Form>(db, "form", formIdObj, {
    $unset: {
      url: 1,
    },
  });
}

export async function getSerializedFormList(): Promise<
  Partial<FormSerialized>[]
> {
  const user = await requireUser();

  try {
    const forms: Form[] = await find(
      db,
      "form",
      { createdBy: new ObjectId(user.id) },
      { updatedAt: -1 },
    );

    const serializedForms: FormSerialized[] = forms.map((form) =>
      serializeForm(form),
    );

    return serializedForms;
  } catch (err: any) {
    throw new Error("Błąd podczas pobierania formularzy:", err);
  }
}

export async function getFormById(formId: string): Promise<Form> {
  const form = await findById<Form>(db, "form", new ObjectId(formId));
  if (!form) throw new Error("Invalid form id");
  return form;
}

export async function getFormsByType(type: FormType): Promise<Form[]> {
  const forms = await find<Form>(db, "form", { type });
  return forms;
}

export async function removeForm(formId: string): Promise<void> {
  await deleteById(db, "form", new ObjectId(formId));
}

export async function addFieldToForm(
  formId: string,
  inputData: FormInput,
): Promise<Form> {
  const result: WithId<Form> | null = await updateById<Form>(
    db,
    "form",
    new ObjectId(formId),
    {
      $push: {
        inputs: {
          ...inputData,
        },
      },
      $set: {
        updatedAt: new Date(),
      },
    },
  );

  if (!result) {
    throw new Error("Nie udało się dodać pola formularza");
  }

  return result;
}

export async function addFormHeaderFile(
  formId: string,
  fileId: string,
): Promise<void> {
  const form = await getFormById(formId);
  const oldHeaderFileId = form.headerFileId;

  try {
    await updateById(db, "form", new ObjectId(formId), {
      $set: {
        headerFileId: fileId,
        lastModifiedAt: new Date(),
      },
    });

    if (!oldHeaderFileId) return;

    await removeFile(oldHeaderFileId);
  } catch (e) {
    /* Reset to old file if sth gfoes wrong (?) */
    await updateById(db, "form", new ObjectId(formId), {
      $set: {
        headerFileId: fileId,
      },
    });
  }
}

export async function removeFormHeaderFile(formId: string): Promise<void> {
  const form = await getFormById(formId);
  const fileId = form.headerFileId;

  if (!fileId) {
    throw new Error("Formularz nie ma obrazka nagłówku");
  }

  try {
    await updateById(db, "form", new ObjectId(formId), {
      $unset: {
        headerFileId: 1,
      },
      $set: {
        lastModifiedAt: new Date(),
      },
    });

    await removeFile(fileId);
  } catch (e) {
    /* Reset to old file if sth gfoes wrong (?) */
    await updateById(db, "form", new ObjectId(formId), {
      $set: {
        headerFileId: fileId,
      },
    });
  }
}

export async function toggleDisplayAuthorEmail(
  formId: ObjectId,
): Promise<void> {
  const form = (await findById(db, "form", formId)) as Form;

  await update<Form>(
    db,
    "form",
    {
      _id: form._id,
    },
    {
      $set: {
        displayAuthorEmail: !form.displayAuthorEmail,
        updatedAt: new Date(),
      },
    },
  );
}

/* returns header image data and author email */
export async function getFormAdditionalData(formId: string): Promise<{
  headerFileData?: string;
  authorEmail: string;
}> {
  const form = await getFormById(formId);
  const file: File | null = form.headerFileId
    ? await getFileById(form.headerFileId)
    : null;

  const authorId = form.createdBy?.toString();
  const formAuthor = authorId ? await getUserById(authorId as string) : null;

  return {
    headerFileData: file ? serializeFile(file)?.data : undefined,
    authorEmail: formAuthor?.committeeEmail || "",
  };
}

export async function copyForm(
  db: Db,
  form: Form | FormSerialized,
  authorId: string,
): Promise<ObjectId> {
  const isAuthor = isUserAuthor(form, authorId);

  if (!isAuthor)
    throw new Error("Tylko autor/autorka może kopiować formularz.");

  const inputs = form.inputs.map((formInput) => {
    const uuid = uuidv4();

    return {
      ...formInput,
      submittedValues: [],
      id: makeId(uuid),
    };
  });

  const { insertedId } = await insert<Form>(db, "form", {
    ...form,
    _id: new ObjectId(),
    createdBy: new ObjectId(form.createdBy),
    createdAt: new Date(),
    updatedAt: new Date(),
    state: "draft",
    url: undefined,
    inputs,
    title: `[KOPIA] ${form.title}`,
  });

  return insertedId;
}

export const checkFormLimitError = async (
  userId: ObjectId,
): Promise<string | null> => {
  if (await hasReachedFormLimit(userId)) {
    return `Limit formularzy osiągnięty: ${maxFormCount}`;
  }
  return null;
};
