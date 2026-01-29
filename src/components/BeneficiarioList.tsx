import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function BeneficiarioList({
  refresh,
  onEdit,
}: {
  refresh: number;
  onEdit: (b: any) => void;
}) {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    api.get("/beneficiarios").then((r) => setData(r.data));
  }, [refresh]);

  const eliminar = async (id: number) => {
    if (!confirm("¿Eliminar beneficiario?")) return;
    await api.delete(`/beneficiarios/${id}`);
    setData((d) => d.filter((x) => x.id !== id));
  };

  const abreviarDocumento = (tipo: string) => {
    if (tipo.includes("Identidad")) return "DNI";
    if (tipo.includes("Pasaporte")) return "PAS";
    if (tipo.includes("Extranjería")) return "CE";
    return tipo.substring(0, 3).toUpperCase();
  };

  return (
    <div className="bg-white mt-6 rounded-xl shadow p-4">
      <h2 className="font-bold text-lg text-center mb-5">Listado de Beneficiarios</h2>

      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="th">Nombre</th>
            <th className="th"><div className="ml-1">Documento</div></th>
            <th className="th"><div className="text-center"> sexo</div></th>
            <th className="th "><div className="text-center"> Acciones</div></th>
          </tr>
        </thead>

        <tbody>
          {data.map((b) => (
            <tr key={b.id} className="border-b hover:bg-gray-50">
              <td className="td "><div className="border-e">
                {b.nombres} {b.apellidos}</div>
              </td>
              <td className="td "><div className="border-e">
                <span className="font-semibold  ml-1 ">
                  {abreviarDocumento(b.tipoDocumento)}
                </span>{" - "}
                {b.numeroDocumento}</div>
              </td>

              <td className="td text-center"><div className="border-e">{b.sexo}</div></td>
              <td className="td text-center space-x-2">
                <button onClick={() => onEdit(b)} className="btn bg-yellow-400">
                  Editar
                </button>
                <button
                  onClick={() => eliminar(b.id)}
                  className="btn bg-red-500 text-white"
                >
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
