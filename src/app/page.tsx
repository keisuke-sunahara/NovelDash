import TrackForm from "@/components/TrackForm";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>あなたの作品の伸びを、毎日自動で記録</h1>
        <p>
          Nコードを入れるだけ。ブックマーク・総合ポイント・感想数の推移をグラフで見られます。
          <br />
          登録不要・無料。
        </p>
        <div className="card">
          <TrackForm />
          <p className="notice">
            『小説家になろう』掲載作品に対応。データは公式APIから1日1回取得します。
          </p>
        </div>
      </section>
      <section className="card">
        <h2>使い方</h2>
        <p>
          1. Nコードを入力すると、あなた専用のダッシュボードURLが発行されます
          <br />
          2. そのURLをブックマークしてください（このURLがあなたのページです）
          <br />
          3. 翌日から推移グラフが育っていきます。1ページで3作品まで追跡できます
        </p>
      </section>
    </>
  );
}
