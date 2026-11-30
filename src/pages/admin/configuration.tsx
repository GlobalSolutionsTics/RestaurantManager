import { useRouter } from "next/router";
import ProtectPage from "./components/protectPage";
import Head from "next/head";
import MenuAdmin from "@/components/admin/menu";
import { PageHeader } from "@/components/PageHeader";
import {
  EditOutlined,
  ImageOutlined,
  MiscellaneousServicesOutlined,
  PlaceOutlined,
  SettingsOutlined,
} from "@mui/icons-material";
import { Alert, TextField } from "@mui/material";
import { Formik } from "formik";
import {
  listConfigurationService,
  updateConfigurationService,
} from "@/services/config";
import { useEffect, useState } from "react";
import { TConifg } from "@/types/configuration.types";
import { TOKEN_ID } from "@/utils/strings";
import { ADMIN } from "@/utils/users";
import { applyThemeMode } from "@/utils/theme";

const initialConfiguration: TConifg = {
  kitchens: 0,
  tablesActives: 0,
  mode: "light",
  address: "",
  logo: "",
};

const primaryButton =
  "inline-flex min-h-[2.5rem] items-center justify-center gap-2 rounded-xl bg-blue-dark px-4 py-2 text-sm font-semibold text-white hover:bg-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-dark disabled:bg-slate-200 disabled:text-slate-600";
const maxLogoBytes = 600 * 1024;

const readFileAsDataUrl = (file: File, mimeType: string) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (typeof result !== "string") {
        reject(new Error("No se pudo leer el archivo."));
        return;
      }
      const base64 = result.split(",", 2)[1];
      if (!base64) {
        reject(new Error("El archivo no contiene una imagen válida."));
        return;
      }
      resolve(`data:${mimeType};base64,${base64}`);
    };
    reader.onerror = () => reject(new Error("No se pudo leer el archivo."));
    reader.readAsDataURL(file);
  });

const ConfigurationPage = () => {
  const [configuration, setConfiguration] =
    useState<TConifg>(initialConfiguration);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [configurationLoaded, setConfigurationLoaded] = useState(false);
  const [logoPreviewError, setLogoPreviewError] = useState(false);
  const [logoUploadError, setLogoUploadError] = useState("");
  const [logoFileName, setLogoFileName] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const router = useRouter();

  const getConfigurations = async () => {
    const token = sessionStorage.getItem(TOKEN_ID);
    if (!token) {
      void router.push("/admin");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    const result = await listConfigurationService(token);
    if (result) {
      setConfiguration({ ...initialConfiguration, ...result });
      applyThemeMode(result.mode);
      setConfigurationLoaded(true);
    } else {
      setError("No se pudo cargar la configuración. Intenta nuevamente.");
    }
    setLoading(false);
  };

  useEffect(() => {
    void getConfigurations();
    // Load once after the page mounts; router methods are stable for this flow.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateConfiguration = async (payload: TConifg) => {
    const token = sessionStorage.getItem(TOKEN_ID);
    if (!token) {
      void router.push("/admin");
      return;
    }

    setSaving(true);
    setError("");
    setNotice("");
    const normalizedPayload: TConifg = {
      ...payload,
      kitchens: Number(payload.kitchens),
      tablesActives: Number(payload.tablesActives),
      address: payload.address?.trim() ?? "",
      logo: payload.logo?.trim() ?? "",
    };
    const updated = await updateConfigurationService(token, normalizedPayload);
    if (updated) {
      setConfiguration(normalizedPayload);
      applyThemeMode(normalizedPayload.mode);
      setNotice("La configuración del negocio se guardó correctamente.");
    } else {
      setError("No se pudieron guardar los cambios. Intenta nuevamente.");
    }
    setSaving(false);
  };

  return (
    <ProtectPage push={router.push} requiredProfiles={ADMIN}>
      <Head>
        <title>Configuración | Administración</title>
      </Head>
      <div className='flex min-h-screen bg-slate-100'>
        <MenuAdmin basePath={router.pathname} router={router} />
        <main className='min-w-0 flex-1 px-3 py-5 text-slate-900 sm:px-8 lg:py-10'>
          <div className='mx-auto max-w-6xl space-y-6'>
            <PageHeader
              title='Configuración'
              description='Personaliza los datos de tu negocio, su apariencia y las opciones de operación.'
              icon={<MiscellaneousServicesOutlined />}
            />
            {notice && <Alert severity='success'>{notice}</Alert>}
            {error && (
              <Alert
                severity='error'
                action={
                  <button
                    type='button'
                    className='text-sm font-semibold underline'
                    onClick={() => void getConfigurations()}
                  >
                    Reintentar
                  </button>
                }
              >
                {error}
              </Alert>
            )}
            {loading ? (
              <p
                className='rounded-2xl border border-slate-200 bg-white p-6 text-slate-600'
                role='status'
              >
                Cargando configuración…
              </p>
            ) : !configurationLoaded ? null : (
              <Formik
                enableReinitialize
                initialValues={configuration}
                onSubmit={updateConfiguration}
              >
                {({
                  values,
                  handleChange,
                  handleBlur,
                  handleSubmit,
                  setFieldValue,
                }) => (
                  <form onSubmit={handleSubmit} className='space-y-4'>
                    <section className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6'>
                      <div className='mb-5 flex items-center gap-3'>
                        <span className='grid h-10 w-10 place-items-center rounded-xl bg-blue-dark/10 text-blue-dark'>
                          <PlaceOutlined />
                        </span>
                        <div>
                          <h2 className='text-lg font-semibold'>
                            Datos del negocio
                          </h2>
                          <p className='text-sm text-slate-600'>
                            Esta información identifica la ubicación de tu
                            restaurante.
                          </p>
                        </div>
                      </div>
                      <TextField
                        fullWidth
                        multiline
                        minRows={2}
                        id='address'
                        name='address'
                        label='Dirección del negocio'
                        placeholder='Calle, número, colonia, ciudad y referencias'
                        value={values.address ?? ""}
                        onChange={handleChange}
                        onBlur={handleBlur}
                      />
                    </section>

                    <section className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6'>
                      <div className='mb-5 flex items-center gap-3'>
                        <span className='grid h-10 w-10 place-items-center rounded-xl bg-blue-dark/10 text-blue-dark'>
                          <ImageOutlined />
                        </span>
                        <div>
                          <h2 className='text-lg font-semibold'>
                            Logo del negocio
                          </h2>
                          <p className='text-sm text-slate-600'>
                            Sube una imagen PNG, JPG o SVG para identificar tu
                            negocio.
                          </p>
                        </div>
                      </div>
                      <div className='grid items-start gap-5 md:grid-cols-[minmax(0,1fr)_12rem]'>
                        <div className='space-y-2'>
                          <label
                            htmlFor='logo-upload'
                            className='block text-sm font-medium text-slate-700'
                          >
                            Archivo del logo
                          </label>
                          <input
                            id='logo-upload'
                            name='logo-upload'
                            type='file'
                            accept='.png,.jpg,.jpeg,.svg,image/png,image/jpeg,image/svg+xml'
                            aria-describedby='logo-upload-help'
                            className='block w-full rounded-xl border border-slate-300 bg-white text-sm text-slate-700 file:mr-4 file:border-0 file:bg-slate-100 file:px-4 file:py-3 file:font-semibold file:text-blue-dark hover:file:bg-slate-200'
                            onChange={async (event) => {
                              const input = event.currentTarget;
                              const file = input.files?.[0];
                              if (!file) return;

                              setLogoUploadError("");
                              const extension = file.name
                                .split(".")
                                .pop()
                                ?.toLowerCase();
                              const mimeByExtension: Record<string, string> = {
                                png: "image/png",
                                jpg: "image/jpeg",
                                jpeg: "image/jpeg",
                                svg: "image/svg+xml",
                              };
                              const mimeType = extension
                                ? mimeByExtension[extension]
                                : undefined;

                              if (
                                !mimeType ||
                                (file.type &&
                                  file.type !== mimeType &&
                                  !(
                                    mimeType === "image/jpeg" &&
                                    file.type === "image/jpg"
                                  ))
                              ) {
                                setLogoUploadError(
                                  "Elige un archivo PNG, JPG o SVG válido.",
                                );
                                input.value = "";
                                return;
                              }
                              if (file.size > maxLogoBytes) {
                                setLogoUploadError(
                                  "El archivo debe pesar 600 KB o menos para guardarse en Firestore.",
                                );
                                input.value = "";
                                return;
                              }

                              try {
                                const logo = await readFileAsDataUrl(
                                  file,
                                  mimeType,
                                );
                                await setFieldValue("logo", logo);
                                setLogoFileName(file.name);
                                setLogoPreviewError(false);
                              } catch {
                                setLogoUploadError(
                                  "No se pudo leer la imagen. Intenta con otro archivo.",
                                );
                              } finally {
                                input.value = "";
                              }
                            }}
                          />
                          <p
                            id='logo-upload-help'
                            className='text-xs text-slate-500'
                          >
                            Máximo 600 KB.
                          </p>
                          {logoFileName && (
                            <p className='break-all text-xs text-slate-600'>
                              Archivo seleccionado: {logoFileName}
                            </p>
                          )}
                          {logoUploadError && (
                            <p className='text-sm text-rose-700' role='alert'>
                              {logoUploadError}
                            </p>
                          )}
                          {values.logo && (
                            <button
                              type='button'
                              className='text-sm font-semibold text-blue-dark underline'
                              onClick={() => {
                                void setFieldValue("logo", "");
                                setLogoFileName("");
                                setLogoPreviewError(false);
                              }}
                            >
                              Quitar logo
                            </button>
                          )}
                        </div>
                        <div className='flex min-h-32 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4'>
                          {values.logo && !logoPreviewError ? (
                            <img
                              src={values.logo}
                              alt='Vista previa del logo del negocio'
                              className='max-h-24 max-w-full object-contain'
                              onError={() => {
                                setLogoPreviewError(true);
                              }}
                            />
                          ) : values.logo ? (
                            <span className='text-center text-sm text-slate-500'>
                              No se pudo cargar esta imagen
                            </span>
                          ) : (
                            <span className='text-center text-sm text-slate-500'>
                              La vista previa del logo aparecerá aquí
                            </span>
                          )}
                        </div>
                      </div>
                    </section>

                    <section className='rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6'>
                      <div className='mb-5 flex items-center gap-3'>
                        <span className='grid h-10 w-10 place-items-center rounded-xl bg-blue-dark/10 text-blue-dark'>
                          <SettingsOutlined />
                        </span>
                        <div>
                          <h2 className='text-lg font-semibold'>Operación</h2>
                          <p className='text-sm text-slate-600'>
                            Define la capacidad y apariencia general del
                            sistema.
                          </p>
                        </div>
                      </div>
                      <div className='grid gap-4 sm:grid-cols-2'>
                        <TextField
                          fullWidth
                          id='kitchens'
                          name='kitchens'
                          label='Cocinas activas'
                          type='number'
                          inputProps={{ min: 0 }}
                          value={values.kitchens}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <TextField
                          fullWidth
                          id='tablesActives'
                          name='tablesActives'
                          label='Mesas activas'
                          type='number'
                          inputProps={{ min: 0 }}
                          value={values.tablesActives}
                          onChange={handleChange}
                          onBlur={handleBlur}
                        />
                        <TextField
                          select
                          fullWidth
                          id='mode'
                          name='mode'
                          label='Tema del proyecto'
                          value={values.mode}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          SelectProps={{ native: true }}
                        >
                          <option value='light'>Modo normal</option>
                          <option value='dark'>Modo oscuro</option>
                        </TextField>
                        <div className='flex flex-col justify-center rounded-xl bg-slate-50 px-4 py-3'>
                          <span className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
                            Tipo de plan
                          </span>
                          <span className='mt-1 text-base font-semibold text-slate-800'>
                            Infinite
                          </span>
                        </div>
                      </div>
                    </section>

                    <div className='flex justify-end'>
                      <button
                        type='submit'
                        disabled={saving}
                        className={primaryButton}
                      >
                        <EditOutlined fontSize='small' />
                        {saving ? "Guardando…" : "Guardar configuración"}
                      </button>
                    </div>
                  </form>
                )}
              </Formik>
            )}
          </div>
        </main>
      </div>
    </ProtectPage>
  );
};

export default ConfigurationPage;
