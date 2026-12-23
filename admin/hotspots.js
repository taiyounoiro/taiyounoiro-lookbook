
const HotspotItemsControl = ({ value, onChange, entry, getAsset, forID }) => {
  const { useState } = CMS.React;
  const [activeIndex, setActiveIndex] = useState(null);

  const items = Array.isArray(value)
    ? value
    : value?.toJS?.() || [];

  const imagePath = entry?.getIn(['data', 'image']);
  const imageUrl = imagePath
    ? (getAsset(imagePath)?.url || imagePath)
    : '';

  const updateItem = (index, changes) => {
    const next = items.map((item, i) =>
      i === index ? { ...item, ...changes } : item
    );
    onChange(next);
  };

  const addItem = () => {
    const next = [
      ...items,
      {
        name: '',
        url: '',
        position_x: 50,
        position_y: 50,
      },
    ];
    onChange(next);
    setActiveIndex(next.length - 1);
  };

  const removeItem = (index) => {
    const next = items.filter((_, i) => i !== index);
    onChange(next);
    setActiveIndex(null);
  };

  const placeMarker = (event) => {
    if (activeIndex === null || !imageUrl) return;

    const rect = event.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100,
      ((event.clientX - rect.left) / rect.width) * 100
    ));
    const y = Math.max(0, Math.min(100,
      ((event.clientY - rect.top) / rect.height) * 100
    ));

    updateItem(activeIndex, {
      position_x: Math.round(x * 10) / 10,
      position_y: Math.round(y * 10) / 10,
    });
  };

  return html`
    <div style="display:flex; flex-direction:column; gap:14px;">
      <p style="margin:0; font-size:13px; color:#6b6255;">
        ① 商品を追加 → ②「配置する」を選択 → ③ 写真をクリック
      </p>

      ${imageUrl
        ? html`
          <div
            style="position:relative; width:100%; max-width:460px; cursor:crosshair;"
            onClick=${placeMarker}
          >
            <img
              src=${imageUrl}
              alt="コーディネート写真"
              style="display:block; width:100%; height:auto;"
            />
            ${items.map((item, index) => html`
              <div
                key=${index}
                style=${{
                  position:'absolute',
                  left:`${Number(item.position_x ?? 50)}%`,
                  top:`${Number(item.position_y ?? 50)}%`,
                  transform:'translate(-50%, -50%)',
                  width:'30px',
                  height:'30px',
                  borderRadius:'50%',
                  background: index === activeIndex ? '#a66b42' : '#fff',
                  color: index === activeIndex ? '#fff' : '#554b3d',
                  border:'2px solid #fff',
                  boxShadow:'0 1px 5px #0005',
                  display:'flex',
                  alignItems:'center',
                  justifyContent:'center',
                  fontWeight:'bold',
                  fontSize:'13px',
                  pointerEvents:'none',
                }}
              >
                ${index + 1}
              </div>
            `)}
          </div>
        `
        : html`
          <p style="padding:20px; background:#f6f2e9; color:#776d60;">
            先にコーディネート写真をアップロードしてください。
          </p>
        `
      }

      ${activeIndex !== null
        ? html`<p style="margin:0; color:#a66b42; font-size:13px;">
            商品 ${activeIndex + 1} の配置先を写真上でクリックしてください。
          </p>`
        : html`<p style="margin:0; color:#777; font-size:13px;">
            配置したい商品の「配置する」を押してください。
          </p>`
      }

      ${items.map((item, index) => html`
        <div
          key=${index}
          style="border:1px solid #ddd5c9; border-radius:8px; padding:12px; display:flex; flex-direction:column; gap:8px;"
        >
          <strong style="font-size:14px;">商品 ${index + 1}</strong>

          <label style="font-size:12px;">商品名</label>
          <input
            type="text"
            value=${item.name || ''}
            onChange=${(e) => updateItem(index, { name:e.target.value })}
            style="padding:9px; border:1px solid #ccc; border-radius:5px; width:100%; box-sizing:border-box;"
          />

          <label style="font-size:12px;">BASE商品URL</label>
          <input
            type="url"
            value=${item.url || ''}
            onChange=${(e) => updateItem(index, { url:e.target.value })}
            style="padding:9px; border:1px solid #ccc; border-radius:5px; width:100%; box-sizing:border-box;"
          />

          <div style="display:flex; align-items:center; gap:10px;">
            <button
              type="button"
              onClick=${() => setActiveIndex(index)}
              style=${{
                padding:'8px 14px',
                border:'0',
                borderRadius:'5px',
                background:activeIndex === index ? '#a66b42' : '#eee7dc',
                color:activeIndex === index ? '#fff' : '#554b3d',
                cursor:'pointer',
              }}
            >
              ${activeIndex === index ? '配置する商品に選択中' : 'この商品を配置する'}
            </button>
            <button
              type="button"
              onClick=${() => removeItem(index)}
              style="padding:8px 12px; border:1px solid #ccc; border-radius:5px; background:white; cursor:pointer;"
            >
              削除
            </button>
          </div>

          <small style="color:#777;">
            横 ${item.position_x ?? 50}% ／ 縦 ${item.position_y ?? 50}%
          </small>
        </div>
      `)}

      <button
        id=${forID}
        type="button"
        onClick=${addItem}
        style="padding:12px; border:1px dashed #a99a85; border-radius:7px; background:#f6f2e9; color:#554b3d; cursor:pointer;"
      >
        ＋ 商品を追加
      </button>
    </div>
  `;
};

CMS.registerFieldType('hotspot-items', HotspotItemsControl);
