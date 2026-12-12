import Link from "next/link";
export default function Credits() {
  return (
    <main className="section shell credits-page">
      <Link href="/">← Back to the journey / 返回旅程</Link>
      <p className="eyebrow" style={{ marginTop: 40 }}>
        THE GRAND TOUR · A SMALL GALLERY
      </p>
      <h1>
        Art & image credits
        <br />
        <span lang="zh-CN">艺术与图片来源</span>
      </h1>
      <p>
        Real places, photographed by talented people. Historic art is used as a
        decorative backdrop; photographs are illustrative and do not promise
        weather or seasonal conditions for the trip.
      </p>
      <p lang="zh-CN">
        照片展现真实地点，历史名画作为装饰背景。图片仅供欣赏，不代表旅行日期的天气或季节状况。
      </p>
      <article>
        <h2>Primavera · Sandro Botticelli</h2>
        <p>
          Public-domain painting, c. 1480, Uffizi Galleries, Florence. Digital
          reproduction from the Google Art Project via Wikimedia Commons. Used
          in the painted hero and concert section with a colour overlay.
        </p>
        <a href="https://commons.wikimedia.org/wiki/File:Sandro_Botticelli_-_La_Primavera_-_Google_Art_Project.jpg">
          Original artwork and reproduction
        </a>
      </article>
      <article>
        <h2>Landwasser Viaduct · David Gubler</h2>
        <p>
          Photograph by Kabelleger / David Gubler, bahnbilder.ch. A RhB train
          travelling from St. Moritz to Chur, January 2010. Licensed under{" "}
          <a href="https://creativecommons.org/licenses/by-sa/3.0/">
            CC BY-SA 3.0
          </a>
          . The image is resized and cropped for the layout; these adaptations
          remain under the same licence. The winter scene is not a forecast for
          October.
        </p>
        <p>
          <a href="https://commons.wikimedia.org/wiki/File:RhB_Ge_4-4_III_UNESCO_Weltkulturerbe_auf_Landwasserviadukt.jpg">
            Original image, creator and licence
          </a>{" "}
          ·{" "}
          <a href="https://www.bahnbilder.ch/picture/5701">
            Photographer’s page
          </a>
        </p>
      </article>
      <article>
        <h2>Florence Cathedral · Petar Milošević</h2>
        <p>
          View from Michelangelo hill. Licensed under{" "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">
            CC BY-SA 4.0
          </a>
          . Resized and cropped; these adaptations remain under the same
          licence.
        </p>
        <a href="https://commons.wikimedia.org/wiki/File:Florence_Duomo_from_Michelangelo_hill.jpg">
          Original image, creator and licence
        </a>
      </article>
      <article>
        <h2>European city photography · Unsplash</h2>
        <p>
          City photographs are used under the{" "}
          <a href="https://unsplash.com/license">Unsplash licence</a>,
          downloaded locally and cropped for their frames. Source image links:
        </p>
        <ul>
          {[
            ["Vienna / 维也纳", "1516550893923-42d28e5677af"],
            ["Budapest / 布达佩斯", "1549877452-9c387954fbc2"],
            ["Prague / 布拉格", "1541849546-216549ae216d"],
            ["Munich / 慕尼黑", "1595867818082-083862f3d630"],
            ["Berlin / 柏林", "1560969184-10fe8719e047"],
          ].map(([name, id]) => (
            <li key={id}>
              <a href={`https://images.unsplash.com/photo-${id}`}>{name}</a>
            </li>
          ))}
        </ul>
      </article>
      <article>
        <h2>A note on this journal / 关于本手记</h2>
        <p>
          The itinerary is a family planning draft. Only the Vienna concert on
          21 October and Berlin concert on 5 November 2026 were reported booked.
          All other plans, travel times, accommodation and visits are
          provisional. Train durations are general estimates, not verified 2026
          timetables.
        </p>
        <p lang="zh-CN">
          本行程是家庭规划草案，仅2026年10月21日维也纳和11月5日柏林的音乐会已报告购票。其余路线、交通时间、住宿和参观均为暂定。列车时长为一般估计，并非已核实的2026年时刻表。
        </p>
        <p>
          This is a public link with search indexing discouraged, not a
          password-protected space. Personal notes and checklist changes are
          kept in this browser’s local storage only and are not sent to a
          server. Avoid entering passport numbers, booking references or other
          sensitive details.
        </p>
        <p lang="zh-CN">
          此为公开链接（已设置不建议搜索引擎收录），并非密码保护页面。个人笔记与清单仅保存在当前浏览器，不发送至服务器。请勿输入护照号码、预订编号或其他敏感信息。
        </p>
      </article>
    </main>
  );
}
