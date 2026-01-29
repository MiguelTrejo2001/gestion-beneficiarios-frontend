import { useState } from "react";
import BeneficiarioForm from "./components/BeneficiarioForm";
import BeneficiarioList from "./components/BeneficiarioList";

export default function App() {
  const [refresh, setRefresh] = useState(0);
  const [editing, setEditing] = useState<any>(null);

  return (
    <div className="max-w-5xl mx-auto p-6 bg-gray-100 min-h-screen">
      <BeneficiarioForm
        onSaved={() => setRefresh(r => r + 1)}
        editing={editing}
        clearEdit={() => setEditing(null)}
      />

      <BeneficiarioList
        refresh={refresh}
        onEdit={b => setEditing(b)}
      />
    </div>
  );
}
