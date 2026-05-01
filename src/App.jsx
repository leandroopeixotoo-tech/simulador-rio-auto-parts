import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Send, Copy, Check, ShieldCheck } from "lucide-react";
import logo from "./assets/logo-rio-auto-parts.png";

const taxas = [
  { parcelas: 2, taxa: 4.11 },
  { parcelas: 3, taxa: 4.81 },
  { parcelas: 4, taxa: 5.51 },
  { parcelas: 5, taxa: 6.21 },
  { parcelas: 6, taxa: 6.91 },
  { parcelas: 7, taxa: 7.9 },
  { parcelas: 8, taxa: 8.6 },
  { parcelas: 9, taxa: 9.3 },
  { parcelas: 10, taxa: 10 },
  { parcelas: 11, taxa: 10.7 },
  { parcelas: 12, taxa: 11.4 },
];

function moeda(valor) {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number.isFinite(valor) ? valor : 0);
}

function numeros(valor) {
  return String(valor).replace(/\D/g, "");
}

export default function App() {
  const [valorCentavos, setValorCentavos] = useState("100000");
  const [receberInteiro, setReceberInteiro] = useState(false);
  const [copiado, setCopiado] = useState(false);

  const valorBase = useMemo(() => Number(valorCentavos || 0) / 100, [valorCentavos]);

  const simulacoes = useMemo(() => {
    return taxas.map(({ parcelas, taxa }) => {
      const taxaDecimal = taxa / 100;
      const valorVenda = receberInteiro ? valorBase / (1 - taxaDecimal) : valorBase;
      const valorRecebe = receberInteiro ? valorBase : valorBase * (1 - taxaDecimal);
      const parcelaCliente = valorVenda / parcelas;

      return { parcelas, taxa, valorVenda, valorRecebe, parcelaCliente };
    });
  }, [valorBase, receberInteiro]);

  const mensagemWhatsApp = `Olá! Segue a simulação de pagamento da Rio Auto Parts:

Valor base: ${moeda(valorBase)}
Modo: ${receberInteiro ? "taxa embutida no valor da venda" : "taxa descontada no recebimento"}

${simulacoes
    .map(
      (s) =>
        `${s.parcelas}x de ${moeda(s.parcelaCliente)} | Total: ${moeda(s.valorVenda)} | Recebimento líquido: ${moeda(s.valorRecebe)}`
    )
    .join("\n")}

Peças usadas nacionais e importadas.`;

  const linkWhatsApp = `https://wa.me/?text=${encodeURIComponent(mensagemWhatsApp)}`;

  async function copiar() {
    await navigator.clipboard.writeText(mensagemWhatsApp);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1400);
  }

  function alterarValor(e) {
    setValorCentavos(numeros(e.target.value));
  }

  return (
    <div className="min-h-screen bg-[#120909] text-zinc-950">
      <main className="mx-auto min-h-screen max-w-md bg-[#f7f4ef] shadow-2xl">
        <section className="relative overflow-hidden bg-gradient-to-br from-[#1b1b1b] via-[#2a1717] to-[#5b0505] px-5 pb-6 pt-5 text-white">
          <div className="absolute -right-20 -top-20 h-52 w-52 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-[#760707]/60 blur-2xl" />

          <div className="relative flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-white p-2 shadow-xl">
              <img src={logo} alt="Rio Auto Parts" className="max-h-full max-w-full object-contain" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-white/60">ferramenta interna</p>
              <h1 className="mt-1 text-2xl font-black leading-tight">Simulador de Vendas</h1>
              <p className="mt-1 text-sm text-white/70">Cartão de crédito parcelado</p>
            </div>
          </div>

          <div className="relative mt-6 rounded-[2rem] border border-white/10 bg-white/10 p-4 backdrop-blur">
            <label className="text-sm font-semibold text-white/75">Valor da venda</label>
            <div className="mt-2 flex items-center rounded-3xl bg-white px-4 py-4 text-zinc-950 shadow-lg">
              <span className="mr-2 text-2xl font-black text-[#760707]">R$</span>
              <input
                inputMode="numeric"
                value={moeda(valorBase).replace("R$", "").trim()}
                onChange={alterarValor}
                className="w-full bg-transparent text-4xl font-black tracking-tight outline-none"
                placeholder="0,00"
              />
            </div>
          </div>
        </section>

        <section className="sticky top-0 z-10 border-b border-[#eadfda] bg-[#f7f4ef]/95 px-5 py-4 backdrop-blur">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-black text-zinc-950">Quero receber o valor inteiro da venda</p>
              <p className="mt-1 text-xs leading-relaxed text-zinc-600">
                Quando ligado, a taxa é embutida no valor cobrado do cliente.
              </p>
            </div>
            <button
              onClick={() => setReceberInteiro(!receberInteiro)}
              className={`relative h-9 w-16 shrink-0 rounded-full transition ${receberInteiro ? "bg-[#760707]" : "bg-zinc-300"}`}
              aria-label="Alternar taxa embutida"
            >
              <motion.span
                layout
                className="absolute top-1 h-7 w-7 rounded-full bg-white shadow-lg"
                style={{ left: receberInteiro ? 33 : 4 }}
                transition={{ type: "spring", stiffness: 520, damping: 32 }}
              />
            </button>
          </div>
        </section>

        <section className="px-5 py-5">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-xl font-black text-zinc-950">Crédito parcelado</h2>
              <p className="text-sm text-zinc-500">Recebimento estimado em 1 dia útil</p>
            </div>
            <div className="flex gap-2">
              <button onClick={copiar} className="flex h-10 items-center gap-2 rounded-2xl border border-zinc-200 bg-white px-3 text-sm font-bold shadow-sm">
                {copiado ? <Check size={16} /> : <Copy size={16} />}
                {copiado ? "Copiado" : "Copiar"}
              </button>
              <a href={linkWhatsApp} target="_blank" rel="noreferrer" className="flex h-10 items-center gap-2 rounded-2xl bg-[#760707] px-3 text-sm font-bold text-white shadow-sm">
                <Send size={16} />
                WhatsApp
              </a>
            </div>
          </div>

          <div className="overflow-hidden rounded-[1.75rem] border border-[#eadfda] bg-white shadow-sm">
            <div className="grid grid-cols-2 bg-[#fff5f1] px-4 py-3 text-sm font-black text-zinc-500">
              <span>{receberInteiro ? "valor a cobrar" : "valor da venda"}</span>
              <span>você recebe</span>
            </div>

            {simulacoes.map((s, index) => (
              <motion.div
                key={s.parcelas}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.02 }}
                className="grid grid-cols-[1fr_1fr] gap-3 border-t border-zinc-100 px-4 py-4"
              >
                <div>
                  <p className="text-xl font-black text-[#d95f02]">{moeda(s.valorVenda)}</p>
                  <p className="mt-1 text-sm text-zinc-500">
                    {s.parcelas}x {moeda(s.parcelaCliente).replace("R$", "")}
                  </p>
                </div>
                <div>
                  <p className="text-xl font-black text-[#005f73]">{moeda(s.valorRecebe)}</p>
                  <p className="mt-1 text-sm text-zinc-500">taxa {s.taxa.toFixed(2).replace(".", ",")}%</p>
                </div>
              </motion.div>
            ))}
          </div>
        </section>

        <section className="px-5 pb-8">
          <div className="rounded-[1.75rem] border border-[#eadfda] bg-white p-4 shadow-sm">
            <div className="flex gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#760707]/10 text-[#760707]">
                <ShieldCheck size={20} />
              </div>
              <div>
                <p className="font-black">Uso interno Rio Auto Parts</p>
                <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                  Simulação de venda no cartão. Valores calculados conforme taxas cadastradas pela empresa.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
