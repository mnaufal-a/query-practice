import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { usePilihanStore, useTemaStore } from "./store";

type Pengguna = { id: number, name: string, email: string };
type PenggunaBaru = { name: string, email: string };

function PenampilTema() {
  const tema = useTemaStore((state) => state.tema);
  return <p>Tema sekarang: {tema}</p>
}

function TombolTema() {
  const gantiTema = useTemaStore((state) => state.gantiTema);
  return <button onClick={gantiTema}>Ganti Tema Sekarang</button>
}

async function ambilPengguna(): Promise<Pengguna[]> {
  const response = await fetch("https://jsonplaceholder.typicode.com/users");
  if(!response.ok) throw new Error("Gagal mengambil data!");
  return response.json();
}

async function ambilDetailPengguna(id: number): Promise<Pengguna> {
  const response = await fetch (
    `https://jsonplaceholder.typicode.com/users/${id}`
  );
  if (!response.ok) throw new Error("Gagal mengambil detail!");
  return response.json();
}

async function tambahPengguna(baru: PenggunaBaru): Promise<Pengguna> {
  const response = await fetch("https://jsonplaceholder.typicode.com/users", {
    method: "POST",
    headers: {"Content-Type": "Application/json"},
    body: JSON.stringify(baru),
  });
  if (!response.ok) throw new Error("Gagal menambahkan Pengguna!");
  return response.json();
}

function DetailPengguna() {
  const id = usePilihanStore((state) => state.idTerpilih)
  const { data, isPending, isError } = useQuery ({
    queryKey: ["pengguna", id],
    queryFn: () => ambilDetailPengguna(id!),
    enabled: id !== null,
  })
  
  if (id === null) return <p>Klik nama untuk melihat detail</p>;
  if (isPending) return <p>Sedang memuat detail</p>;
  if (isError) return <p>Gagal mengambil detail!</p>;
  
  return (
    <p>
      Detail: {data.name} ({data.email})
    </p>
  )
}

function JumlahPengguna() {
  const { data } = useQuery({
    queryKey: ["pengguna"],
    queryFn: ambilPengguna,
  });
  return <p>Total pengguna: {data?.length ?? 0}</p>;
}


function FormTambah() {
  const queryClient = useQueryClient();
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");

  const mutasi = useMutation({
    mutationFn: tambahPengguna,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["pengguna"] });
      setNama("");
      setEmail("");
    }
  })

  return (
    <div>
      <input 
        placeholder="Nama"
        value={nama}
        onChange={(e) => setNama(e.target.value)} 
      />
      <input  
        placeholder="Email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      <button
        onClick={() => mutasi.mutate({ name: nama, email: email })}
        disabled= {mutasi.isPending}
      >
        {mutasi.isPending? "Mengirim..." : "Tambah Pengguna"}
      </button>
      {mutasi.isError && <p>Gagal mengirim, Coba lagi!</p>}
      {mutasi.isSuccess && <p>Berhasil terkirim!</p>}
    </div>
  )
}


export default function App() {
  const pilihPengguna = usePilihanStore((state) => state.pilihPengguna)
  
  const { data, isPending, isError } = useQuery({
    queryKey: ["pengguna"],
    queryFn: ambilPengguna,
  });

  if (isPending) return <p>Sedang Memuat...</p>
  if (isError) return <p>gagal mengambil data!</p>;


  return (
    <div>
      <FormTambah />
      <PenampilTema />
      <TombolTema />
      <JumlahPengguna />
      <DetailPengguna />
      <ul>
        {data.map((pengguna) => (
          <li key={pengguna.id}>
            <button onClick={() => pilihPengguna(pengguna.id)}>
              {pengguna.name}
            </button> {" "}
            - {pengguna.email}
          </li>
        ))}
      </ul>
    </div>
  )
}