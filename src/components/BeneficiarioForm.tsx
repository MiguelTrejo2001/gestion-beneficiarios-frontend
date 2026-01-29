import { useEffect, useState } from "react";
import { api } from "../services/api";
import type { DocumentoIdentidad } from "../types/DocumentoIdentidad";

const normalizeEditing = (b: FormState): FormState => ({
  ...b,
  documentoIdentidadId: Number(b.documentoIdentidadId),
  fechaNacimiento: b.fechaNacimiento?.split("T")[0] || "",
});

interface FormState {
  id?: number;
  nombres: string;
  apellidos: string;
  documentoIdentidadId: number;
  numeroDocumento: string;
  fechaNacimiento: string;
  sexo: string;
}

const emptyForm: FormState = {
  nombres: "",
  apellidos: "",
  documentoIdentidadId: 0,
  numeroDocumento: "",
  fechaNacimiento: "",
  sexo: "",
};

export default function BeneficiarioForm({
  onSaved,
  editing,
  clearEdit
}: {
  onSaved: () => void;
  editing: FormState | null;
  clearEdit: () => void;
}) {
  const [documentos, setDocumentos] = useState<DocumentoIdentidad[]>([]);
  const [errorDoc, setErrorDoc] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState<FormState>({
    nombres: "",
    apellidos: "",
    documentoIdentidadId: 0,
    numeroDocumento: "",
    fechaNacimiento: "",
    sexo: "",
  });

  useEffect(() => {
    api.get("/documentos").then(r => setDocumentos(r.data));
  }, []);

  useEffect(() => {
  if (editing) {
    setForm(normalizeEditing(editing));
   } else {
    setForm(emptyForm); //RESET
  }
}, [editing]);


  const documento = documentos.find(d => d.id === form.documentoIdentidadId);

  useEffect(() => {
    if (!documento) return setErrorDoc("");

    if (documento.soloNumeros && !/^\d*$/.test(form.numeroDocumento)) {
      return setErrorDoc("Solo números permitidos");
    }

    if (form.numeroDocumento.length !== documento.longitud) {
      return setErrorDoc(`Debe tener ${documento.longitud} caracteres`);
    }

    setErrorDoc("");
  }, [form.numeroDocumento, documento]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
 
  if (loading) return;

  setLoading(true);

   if (
    !form.nombres.trim() ||
    !form.apellidos.trim() ||
    !form.documentoIdentidadId ||
    !form.numeroDocumento.trim() ||
    !form.fechaNacimiento ||
    !form.sexo
  ) {
    alert("Complete todos los campos");
    setLoading(false);
    return;
  }

  //VALIDACIÓN DE DOCUMENTO
  if (errorDoc) {
    alert("Documento inválido");
    setLoading(false);
    return;
  }

    try {
      if (form.id) {
        await api.put(`/beneficiarios/${form.id}`, form);
      } else {
        await api.post("/beneficiarios", form);
      }

      onSaved();
      clearEdit();
      setForm({
        nombres: "",
        apellidos: "",
        documentoIdentidadId: 0,
        numeroDocumento: "",
        fechaNacimiento: "",
        sexo: "",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-white p-6 rounded-xl shadow space-y-3">
      <h2 className="text-lg font-bold text-center">
        {form.id ? "Editar Beneficiario" : "Nuevo Beneficiario"}
      </h2>

      <input className="input" placeholder="Nombres"
        value={form.nombres}
        onChange={e => setForm({ ...form, nombres: e.target.value })} required />

      <input className="input" placeholder="Apellidos"
        value={form.apellidos}
        onChange={e => setForm({ ...form, apellidos: e.target.value })} required />

      <select className="input" required
        value={form.documentoIdentidadId}
        onChange={e => setForm({
          ...form,
          documentoIdentidadId: Number(e.target.value),
          numeroDocumento: ""
        })}>
        <option value={0}>Seleccione documento</option>
        {documentos.map(d => (
          <option key={d.id} value={d.id}>
            {d.nombre} ({d.abreviatura})
          </option>
        ))}
      </select>

      <input className="input" required placeholder="Número Documento"
        value={form.numeroDocumento}
        onChange={e => setForm({ ...form, numeroDocumento: e.target.value })}
        disabled={!documento} />

      {errorDoc && <p className="text-red-500 text-xs px-2">{errorDoc}</p>}

      <input type="date" required className="input"
        value={form.fechaNacimiento}
        onChange={e => setForm({ ...form, fechaNacimiento: e.target.value })} />

      <select className="input" required
        value={form.sexo}
        onChange={e => setForm({ ...form, sexo: e.target.value })}>
        <option value="">Sexo</option>
        <option value="M">Masculino</option>
        <option value="F">Femenino</option>
      </select>

      <div className="flex gap-2">
        <button className="text-sm py-1.5 rounded-md bg-blue-600 text-white flex-1 ">
          {loading ? "Guardando..." : "Guardar"}
        </button>

        {form.id && (
          <button
            type="button"
            onClick={clearEdit}
            className="btn bg-gray-300"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  );
}
