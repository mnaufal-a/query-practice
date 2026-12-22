import { create } from "zustand";

type TemaState = {
    tema : "gelap" | "terang";
    gantiTema: () => void;
}

export const useTemaStore = create<TemaState>((set) => ({
    tema: "gelap",
    gantiTema: () => 
        set((state) => ({
            tema: state.tema === "gelap" ? "terang" : "gelap",
        })),
}));

type PilihanState = {
    idTerpilih : number | null;
    pilihPengguna: (id: number) => void;
};

export const usePilihanStore = create<PilihanState>((set) => ({
    idTerpilih: null,
    pilihPengguna: (id) => set ({ idTerpilih: id }),
}))