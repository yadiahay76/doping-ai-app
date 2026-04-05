import Head from "next/head";
import DopingAI from "../components/DopingAI";

export default function Home() {
  return (
    <>
      <Head>
        <title>DopingAI — Sport Integrity Intelligence</title>
        <meta name="description" content="Asisten AI untuk edukasi dan pencegahan doping dalam olahraga. Informasi ilmiah tentang zat terlarang, regulasi WADA, dan integritas olahraga." />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <DopingAI />
    </>
  );
}
