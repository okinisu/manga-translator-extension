// Localize extension-owned UI only. Prompts, translations and page content are excluded.
(() => {
  const en = {
    モデル待機時間: 'Model idle time',
    保持しない: 'Release immediately',
    '1分': '1 min',
    '5分（標準）': '5 min (default)',
    '10分': '10 min',
    '15分': '15 min',
    '30分': '30 min',
    '60分': '60 min',
    '画像準備後に文字検出モデルを保持します。待機中もメモリを使用します。':
      'Keep the text detector loaded after image preparation. It uses memory while idle.',
    'モデル待機時間を保存しました。': 'Model idle time saved.',
    'FP16 Tensor Core（実験・高速化未確認）': 'FP16 Tensor Core (experimental, speedup unproven)',
    '部分INT8 Tensor Core（実験・速度優先）': 'Partial INT8 Tensor Core (experimental, faster)',
    '全体FP16（AMD／NVIDIA・速度優先）': 'Full FP16 (AMD/NVIDIA, faster)',
    '自動（AMD RDNA3は部分FP16）': 'Auto (partial FP16 on AMD RDNA3)',
    '部分FP16（AMD RDNA3向け）': 'Partial FP16 (AMD RDNA3)',
    'FP32（精度優先）': 'FP32 (prefer precision)',
    '翻訳メモ・カスタム指示': 'Translation memory / custom instructions',
    毎回の翻訳に追加する指示: 'Instructions added to each translation',
    '例：人名の表記を統一する。主人公の一人称は「俺」。':
      'Example: Keep names consistent. Use casual speech for the protagonist.',
    '自動保存・最大4000文字。この端末の全作品に共通です。変更は次の話の準備から適用します。空欄で無効になります。':
      'Saved automatically, up to 4,000 characters. Applies to all titles on this device, starting with the next episode preparation. Leave blank to disable.',
    '翻訳メモを保存しました。次の話の準備から適用します。':
      'Translation memory saved. Applies from the next episode preparation.',
    'カスタム指示は4000文字以内で入力してください。': 'Custom instructions must be at most 4,000 characters.',

    '（生成中の仮表示あり）': ' (provisional translations)',
    '生成中の訳文を仮表示：': 'Previewing generated translations: ',
    '件（完了後に確定）': ' items (confirmed when generation finishes)',

    AI応答時間: 'AI response time',
    応答時間の計測をリセット: 'Reset response timings',
    'まだ計測結果はありません。': 'No response timings yet.',
    'このタブの自動送信・直近200件。送信クリックから翻訳JSONの生成完了検知まで（アップロードを除く）。中断・失敗・送信済み依頼の再開は平均に含めません。モデル別の集計ではありません。':
      'Last 200 automatic requests in this tab, from Send click to detection of completed translation JSON, excluding uploads. Interrupted, failed and resumed requests are excluded. Models are not tracked separately.',
    '返答確定待ち（直近） ': 'Last confirmation wait: ',
    '現在の応答待ち ': 'Current response wait: ',
    '平均 ': 'Average: ',
    '直近 ': 'Last: ',

    '直近の推論応答待ち ': 'Last inference response wait: ',
    診断: 'Diagnostics',
    処理済み: 'Processed',
    経過時間: 'Elapsed',
    検出工程の実効: 'Effective detection time',
    '同時依頼（平均）': 'Average requests in flight',
    工程別の平均: 'Average per window',
    前処理: 'Preprocessing',
    推論応答待ち: 'Inference response wait',
    '切り出し / PNG': 'Crop / PNG',
    保存: 'Save',
    '待ち時間・内訳': 'Waits and breakdown',
    元画像の描画: 'Source image drawing',
    推論後の整形: 'Postprocessing',
    ワーカー往復: 'Worker round trip',
    推論依頼の順番待ち: 'Inference request queue',
    切り出しの順番待ち: 'Crop queue',
    画像読込の順番待ち: 'Image loading queue',
    画像組立待ち: 'Image assembly queue',
    画像の組立: 'Image assembly',
    依頼を出していない時間: 'Time without pending requests',
    計測中: 'Recording',
    完了: 'Complete',
    エラー: 'Error',
    キャッシュ利用: 'Using cache',
    GPUの詳細: 'GPU details',
    区間: 'windows',
    件: 'requests',
    'ms/区間': 'ms/window',
    'キャッシュから復元したため、今回は推論していません。': 'Restored from cache; no inference in this run.',
    '検出結果が届くと工程別の時間を表示します。':
      'Per-window timings will appear when detection results arrive.',
    '工程別の値は1区間あたりの平均です。並列中の応答待ちは重なるため、合計は経過時間と一致しません。':
      'Values are averages per window. Concurrent response waits overlap, so their sum differs from elapsed time.',
    '同時依頼はワーカーへの依頼数で、GPU使用率ではありません。':
      'Requests in flight counts worker requests, not GPU utilization.',
    '同時依頼の平均は検出完了後に表示します。':
      'Average requests in flight is shown after detection completes.',
    '記録上限に達したため、一部の計測は省略されています。':
      'The recording limit was reached; some measurements were omitted.',

    '前の依頼の入力欄・添付が残っています。送信せずに停止しました。':
      'The previous prompt or attachment remains. Stopped without sending.',
    自動: 'Auto',
    無効: 'Disabled',
    '有効（試験用）': 'Enabled (experimental)',
    'FP16推論に適用します。有効にすると検出結果が変わる場合があります。':
      'Applies to FP16 inference. Enabling it may change detection results.',
    漫画翻訳: 'Manga Translator',
    バッチのまとめ方: 'Batch size',
    '精度優先（小さめ）': 'Accuracy first (smaller)',
    バランス: 'Balanced',
    '枚数削減（現在の設定）': 'Fewer images (current settings)',
    '小さくまとめるほど1回の対象が減ります。変更は次の話から適用します。':
      'Smaller batches contain fewer regions per request. Changes apply to the next episode.',
    'バッチ設定を保存しました。次の話から適用します。': 'Batch setting saved. Applies to the next episode.',
    'バッチ設定が不正です。': 'Invalid batch setting.',
    検出方式: 'Detection mode',
    'GPU＋CPU併用': 'GPU + CPU',
    CPUのみ: 'CPU only',
    翻訳元: 'Source language',
    翻訳先: 'Target language',
    使用するAI: 'AI service',
    ChatGPTのチャット: 'ChatGPT chat',
    '一時チャット（標準）': 'Temporary chat (default)',
    通常チャット: 'Regular chat',
    '変更は次の話から適用します。': 'Changes apply to the next episode.',
    'チャット設定を保存しました。次の話から適用します。': 'Chat setting saved. Applies to the next episode.',
    自動判定: 'Auto-detect',
    韓国語: 'Korean',
    日本語: 'Japanese',
    英語: 'English',
    '中国語（簡体字）': 'Chinese (Simplified)',
    '中国語（繁体字）': 'Chinese (Traditional)',
    スペイン語: 'Spanish',
    フランス語: 'French',
    ドイツ語: 'German',
    ロシア語: 'Russian',
    ポルトガル語: 'Portuguese',
    タイ語: 'Thai',
    ベトナム語: 'Vietnamese',
    '裏で全自動翻訳 / 再開': 'Translate in background / Resume',
    停止: 'Stop',
    この話を翻訳する準備: 'Prepare this episode',
    '画像・翻訳を開く': 'Open images and translations',
    訳文で原文を覆う: 'Cover original text with translations',
    詳細設定: 'Advanced settings',
    GPU並列数: 'GPU concurrency',
    GPU推論精度: 'GPU inference precision',
    '自動（FP16優先）': 'Auto (prefer FP16)',
    'FP16（非対応時はFP32）': 'FP16 (FP32 fallback)',
    '2・4並列では検出結果が変わる場合があります。':
      'Detection results may vary with 2 or 4 concurrent GPU sessions.',
    GPUの優先方針: 'GPU preference',
    高性能: 'High performance',
    省電力: 'Low power',
    CPU並列数: 'CPU concurrency',
    '自動（最大4）': 'Auto (up to 4)',
    CPUスレッド数: 'CPU threads',
    '変更は次の検出から適用します。': 'Changes apply to the next detection run.',
    診断を記録する: 'Record diagnostics',
    この話の翻訳表示を消す: 'Remove translations for this episode',
    '漫画翻訳 — 番号付き切り抜き画像': 'Manga Translator — Numbered crops',
    番号付きの画像で翻訳: 'Translate numbered images',
    診断JSONを保存: 'Save diagnostic JSON',
    '保存済みの画像・検出キャッシュを削除': 'Delete saved image and detection cache',
    文字検出を再開: 'Resume text detection',
    '端末内で文字の位置だけを検出し、原文の読み取りと翻訳は選択したAIに依頼します。各画像は文字の大きさを保てる範囲でまとめます。':
      'Text regions are detected on your device. The selected AI reads and translates the cropped images, grouped while preserving text size.',
    選択したAIを開く: 'Open selected AI',
    '選択・位置修正を保存して画像を作り直す': 'Save selections and positions, then rebuild images',
    検出漏れを追加: 'Add a missed region',
    '元画像の番号とピクセル座標で、切り抜く範囲を追加できます。':
      'Add a crop using its source image number and pixel coordinates.',
    画像番号: 'Image number',
    左: 'Left',
    上: 'Top',
    '上（話全体）': 'Top (entire episode)',
    幅: 'Width',
    高さ: 'Height',
    元画像を見る: 'View source image',
    指定範囲を追加する: 'Add this region',
    この翻訳を破棄: 'Discard this translation',
    今回AIへ送る画像: 'Image to send to AI',
    番号付きの原文画像: 'Numbered source image',
    '画像を保存（手動添付用）': 'Save image for manual upload',
    画像をコピー: 'Copy image',
    翻訳依頼文: 'Translation prompt',
    依頼文をコピー: 'Copy prompt',
    翻訳結果の取り込み: 'Import translation results',
    'AI側で自動実行するか、返答のJSON全体をここに貼り付けてください。':
      'Run automatically on the AI page, or paste the complete JSON response here.',
    番号付き画像の翻訳JSON: 'Translation JSON for the numbered image',
    訳文で原文を置き換える: 'Replace original text with translations',
    '読み落としや誤訳は起こり得ます。切り抜きが文字全体を含むか確認してください。吹き出し外の文字も初期状態で選択されます。不要な領域はチェックを外してください。':
      'Reading and translation errors can occur. Check that each crop includes all the text. Text outside speech bubbles is selected by default; uncheck any regions you do not need.',
    '位置を修正（元画像ピクセル）': 'Adjust position (source image pixels)',
    '吹き出し外（要確認）': 'Outside bubble (check)',
    'クラス0：吹き出し (bubble)': 'Class 0: Speech bubble (bubble)',
    'クラス1：吹き出し内の文字 (text_bubble)': 'Class 1: Text inside bubble (text_bubble)',
    'クラス2：吹き出し外の文字 (text_free)・要確認': 'Class 2: Text outside bubble (text_free); check',
    クラス不明: 'Unknown class',
    原文を見る: 'Show original',
    日本語に戻す: 'Show translations',
    位置調整: 'Adjust positions',
    調整を終える: 'Finish adjusting',
    削除: 'Delete',
    'この話の翻訳表示を削除しますか？': 'Remove translations for this episode?',
    日本語訳を修正: 'Edit translation',
    'デバッグ記録中（まだ検出結果なし）': 'Recording diagnostics (no results yet)',
    '今回の原文がまだ送信されていないことをチャットで確認してください。送信済みなら重複送信になります。未送信として状態をリセットしますか？':
      'Check the conversation to confirm that this request has not been sent. If it was sent, resetting could cause a duplicate. Reset its state to unsent?',
    前へ: 'Previous',
    次へ: 'Next',
    指定番号へ切り替え: 'Go to image',
    進捗を再取得: 'Refresh progress',
    選択中の番号付き原文画像: 'Selected numbered source image',
    '切り替え後は入力欄の古い依頼文と添付を消し、「画像＋依頼文を準備」を押してください。':
      'After switching, remove the old prompt and attachment, then click “Prepare image + prompt”.',
    '画像＋依頼文を準備': 'Prepare image + prompt',
    '全自動で翻訳を開始 / 再開': 'Start / resume automatic translation',
    処理を停止: 'Stop processing',
    '手動操作・送信状態の修復': 'Manual actions and send recovery',
    '依頼文だけを入力（画像は別途添付）': 'Insert prompt only (attach image separately)',
    返答を漫画に反映: 'Apply response to manga',
    未送信としてやり直す: 'Reset as unsent',
    '並列数を保存しました。次の文字検出開始・再開時に適用します。':
      'Concurrency saved. Applies when detection starts or resumes.',
    '検出方式を保存しました。次の検出から適用します。': 'Detection mode saved. Applies to the next run.',
    'デバッグ設定を保存しました。次の検出から適用します。':
      'Diagnostic setting saved. Applies to the next run.',
    '保存しました。次の検出から適用します。': 'Saved. Applies to the next detection run.',
    '翻訳言語を保存しました。次の話の準備から適用します。':
      'Translation languages saved. Applies when the next episode is prepared.',
    画像を準備中: 'Preparing images',
    翻訳を再開中: 'Resuming translation',
    翻訳を続行中: 'Continuing translation',
    AIを開いて翻訳を開始中: 'Opening AI to start translation',
    'この話の翻訳が完了しました。': 'This episode is fully translated.',
    '停止しました。送信済みの返答は再開時に取り込みます。':
      'Stopped. Sent requests will be resumed by importing their responses.',
    '翻訳を破棄しました。': 'Translation discarded.',
    '処理用タブが閉じられました。メニューから再開してください。':
      'A processing tab was closed. Resume from the extension menu.',
    '画像の準備は未完了です。': 'Image preparation is incomplete.',
    '翻訳待ちの画像はありません。': 'No images are waiting for translation.',
    デバッグ記録中: 'Recording diagnostics',
    'この話の保存済みキャッシュはありません。画像取得・文字検出を実行します。':
      'No cache for this episode. Downloading images and detecting text.',
    '元画像・検出結果を保存しました（最大3話・256MB・7日間）。':
      'Images and detections cached (up to 3 episodes, 256 MB, 7 days).',
    '容量上限を超えたため、この話のキャッシュは保存しませんでした。':
      'This episode was not cached because it exceeds the size limit.',
    '保存済みキャッシュを削除しました。処理中の翻訳データは維持しています。':
      'Saved cache deleted. Current translation data was retained.',
    '依頼文をコピーしました。': 'Prompt copied.',
    '画像をコピーしました。入力欄に貼り付けてください。': 'Image copied. Paste it into the input box.',
    '画像をコピーしました。ChatGPT入力欄に貼り付けてください。':
      'Image copied. Paste it into the AI input box.',
    '選択・位置修正を保存してから翻訳してください。':
      'Save your selections and positions before translating.',
    '先に選択・位置修正を保存してください。': 'Save your selections and positions first.',
    '先に修正を保存してください。': 'Save your changes first.',
    '再開ボタンで再試行できます。': 'Use Resume to try again.',
    '次の画像を準備しました。': 'The next image is ready.',
    '1話分が完了しました。': 'This episode is complete.',
    依頼文を入力中: 'Inserting prompt',
    送信準備を確認中: 'Checking send readiness',
    画像を添付中: 'Attaching image',
    画像のアップロードを確認中: 'Checking image upload',
    '準備完了・送信待ち': 'Ready to send',
    画像を準備: 'Preparing image',
    返答を待機: 'Waiting for response',
    日本語を反映: 'Applying translation',
    エラーで停止: 'Stopped due to an error',
    '漫画全体の翻訳が完了しました。': 'The entire episode is translated.',
    '漫画上の翻訳表示を確認してください。': 'Check the translations on the manga page.',
    '自動翻訳を実行中です。': 'Automatic translation is running.',
    '現在の進捗を再取得しました。': 'Progress refreshed.',
    '依頼文と画像を準備しています。画像の添付が完了するまで送信しないでください。':
      'Preparing the prompt and image. Wait until the image upload finishes before sending.',
    '依頼文を入力しました。': 'Prompt inserted.',
    '送信状態をリセットしました。入力欄と添付画像を空にしてから再開してください。':
      'Send state reset. Clear the input and attachment before resuming.',
    '翻訳が完了しました。': 'Translation complete.',
    '翻訳待ちの画像はありません（完了または破棄）。': 'No pending images (completed or discarded).',
    '翻訳対象を更新しました。入力欄と添付画像を確認してください。':
      'Translation target updated. Check the prompt and attachment.',
    '処理を停止しました。': 'Processing stopped.',
    '処理を中止しました。': 'Processing cancelled.',
    '処理を停止しました。送信済みの場合は再送せず、返答の取り込みから再開してください。':
      'Processing stopped. If sent, resume by importing the response instead of sending again.',
    'NAVERの漫画ページで操作してください。': 'Use this on a NAVER manga page.',
    'NAVERの漫画ページから実行してください。': 'Start from a NAVER manga page.',
    '漫画の本文ページで開始してください。': 'Start from an episode page.',
    '漫画ページを再読み込みしてください。': 'Reload the manga page.',
    'AIの選択が不正です。': 'Invalid AI service.',
    '設定値が不正です。': 'Invalid setting.',
    '並列数が不正です。': 'Invalid concurrency.',
    '検出方式が不正です。': 'Invalid detection mode.',
    '全自動処理は実行中です。': 'Automatic translation is already running.',
    '開始処理中です。': 'Starting.',
    '全自動処理は停止しています。': 'Automatic translation is stopped.',
    '送信済みの画像は同じAIで再開してください。': 'Resume a sent image using the same AI.',
    '送信済みの画像は同じAIで開いてください。': 'Open a sent image using the same AI.',
    '前の翻訳が残っています。確認画面で完了または破棄してください。':
      'A previous translation remains. Complete or discard it in the review page.',
    '別の話の翻訳が残っています。確認画面で完了または破棄してください。':
      'Another episode is pending. Complete or discard it in the review page.',
    '確認画面で番号付き画像を準備してください。': 'Prepare numbered images on the review page.',
    '入力欄に別の文章があります。空にしてから再開してください。':
      'The input contains another draft. Clear it before resuming.',
    '既に添付された画像があります。削除してから自動処理を再開してください。':
      'An image is already attached. Remove it before resuming.',
    '今回の依頼は送信済み、または送信状態が不明です。返答を確認して取り込んでください。':
      'This request was sent, or its send state is unknown. Check and import its response.',
    '返答が完了するまでお待ちください。': 'Wait until the response is complete.',
    '今回の番号付き画像に対応するJSONがありません。': 'No JSON matches this numbered image.',
    '番号の重複または不一致があります。': 'Duplicate or mismatched IDs.',
    '原文または訳文の形式が不正です。': 'Invalid original or translated text.',
    'この画面からは操作できません。': 'This page is not authorized for this action.',
    '診断データはありません。': 'No diagnostic data.',
    '切り抜きの位置・サイズが不正です。': 'Invalid crop position or size.',
    '画像番号が不正です。': 'Invalid image number.',
    '元画像がありません。': 'Source image not found.',
    '画像を作成できません。': 'Could not create the image.',
    '切り抜きが大きすぎます。': 'The crop is too large.',
    '翻訳開始後は切り抜きの修正・追加はできません。':
      'Crops cannot be edited or added after translation starts.',
    '旧版の処理が残っています。破棄してから開始してください。':
      'An older job remains. Discard it before starting.',
    'WebGPU＋CPU補助': 'WebGPU + CPU fallback',
    'CPU（WASM）': 'CPU (WASM)',
    'GPU：使用していません（CPU検出）': 'GPU: not in use (CPU detection)',
    'GPU情報：未記録': 'GPU information: not recorded',
    '使用GPU：': 'GPU: ',
    'FP16：': 'FP16: ',
    'アダプター対応なし・デバイスで未有効': 'unsupported by adapter; not enabled on device',
    '対応可否不明・デバイスで未有効': 'support unknown; not enabled on device',
    '対応可否不明・有効状態不明': 'support and enablement unknown',
    現在のモデルは部分FP16: 'current model: partial FP16',
    現在のモデルはFP32: 'current model: FP32',
    '名称非公開（WebGPU動作中）': 'name unavailable (WebGPU active)',
    'FP32切り替え：': 'FP32 fallback: ',
    'CPU切り替え：': 'CPU fallback: ',
    '推論用GPUを取得できません。': 'Could not acquire a GPU for inference.',
  };
  const patterns = [
    [
      /^Captureを無効化して再試行：(.*)$/,
      (_, detail) => `Retrying with Capture disabled: ${translate(detail)}`,
    ],
    [
      /^画像取得：(\d+)\/(\d+) ｜ 文字検出：(\d+)\/(\d+|…) ｜ (.*)$/,
      (_, a, b, c, d, detail) =>
        `Images: ${a}/${b} | Text detection: ${c}/${d} | ${detail === 'モデル起動中' ? 'Loading model' : detail === '検出待ち' ? 'Waiting for detection' : translate(detail)}`,
    ],
    [
      /^(.*)・(\d+)並列・実行中(\d+)$/,
      (_, backend, n, active) => `${translate(backend)} · ${n} workers · ${active} active`,
    ],
    [/^欠落(\d+)件のうち(\d+)件を再依頼(します。)?$/, (_, a, b) => `Retrying ${b} of ${a} missing IDs`],
    [
      /^(\d+)件を反映。欠落(\d+)件のうち(\d+)件を再依頼$/,
      (_, a, b, c) => `Applied ${a} translations. Retrying ${c} of ${b} missing IDs`,
    ],
    [/^日本語 (\d+)件$/, (_, n) => `${n} translations`],
    [
      /^画像の添付完了を確認してから「準備完了」と表示します。その後、(ChatGPT|Gemini)の送信ボタンを押してください。$/,
      (_, ai) =>
        `Once the image upload is confirmed, the status will show Ready. Then click the ${ai} send button.`,
    ],
    [
      /^番号付き画像を送信 → 読み取り・翻訳 → 訳文の反映を順番に実行します。この(ChatGPT|Gemini)タブを開いたままにしてください。$/,
      (_, ai) =>
        `Sends each numbered image, reads and translates it, then applies the result. Keep this ${ai} tab open.`,
    ],
    [
      /^準備完了：依頼文を入力しました。(ChatGPT|Gemini)の送信ボタンを押してください。$/,
      (_, ai) => `Ready: prompt inserted. Click the ${ai} send button.`,
    ],
    [
      /^準備完了：画像の添付と依頼文の入力を確認しました。画像プレビューを確認して、(ChatGPT|Gemini)の送信ボタンを押してください。$/,
      (_, ai) => `Ready: image and prompt confirmed. Check the preview, then click the ${ai} send button.`,
    ],
    [
      /^拡張機能が更新されました。この(ChatGPT|Gemini)ページを再読み込みしてください。$/,
      (_, ai) => `Extension updated. Reload this ${ai} page.`,
    ],
    [
      /^(ChatGPT|Gemini)にログインしてから、メニューで再開してください。$/,
      (_, ai) => `Sign in to ${ai}, then resume from the menu.`,
    ],
    [/^翻訳 (\d+) \/ (\d+)(.*)$/, (_, a, b, c) => `Translation ${a} / ${b}${translate(c)}`],
    [
      /^1話の検出(\d+)領域 — 翻訳画像 (\d+)\/(\d+)$/,
      (_, a, b, c) => `${a} regions detected — Translation image ${b}/${c}`,
    ],
    [/^本文画像を取得：(\d+)\/(\d+)$/, (_, a, b) => `Downloading images: ${a}/${b}`],
    [/^文字領域を検出：(\d+)\/(\d+)(.*)$/, (_, a, b, c) => `Detecting text: ${a}/${b}${translate(c)}`],
    [/^漫画文字検出モデルを起動中（(\d+)並列）…$/, (_, n) => `Starting detector (${n} concurrent workers)…`],
    [
      /^画像 (\d+) の(\d+)件を(訳文に置き換え|反映し)ました。(.*)$/,
      (_, a, b, c, d) => `Applied ${b} translations from image ${a}. ${translate(d)}`,
    ],
    [/^(\d+)領域を(\d+)枚の画像にまとめました。$/, (_, a, b) => `Packed ${a} regions into ${b} images.`],
    [
      /^ID (\S+) — 画像(\d+) (.*?) 検出(\d+)%$/,
      (_, a, b, c, d) => `ID ${a} — Image ${b} ${translate(c)} Confidence ${d}%`,
    ],
    [
      /^返答の番号が不足しています（(\d+)\/(\d+)件）。$/,
      (_, a, b) => `Response IDs are missing (${a}/${b}).`,
    ],
    [
      /^保存済みキャッシュを再利用：元画像(\d+)枚・文字領域(\d+)件（画像取得・モデル検出を省略）$/,
      (_, a, b) => `Using cache: ${a} source images, ${b} regions (download and detection skipped).`,
    ],
    [
      /^画像 (\d+) \/ (\d+) に切り替えました。(.*)$/,
      (_, a, b) =>
        `Switched to image ${a} / ${b}. Remove the old prompt and attachment, then prepare the new image and prompt.`,
    ],
    [/^次の画像：(\d+) \/ (\d+)$/, (_, a, b) => `Next image: ${a} / ${b}`],
    [
      /^(ChatGPT|Gemini)の入力欄が見つかりません。(.*)$/,
      (_, a) => `${a} input not found. Check that you are signed in and in chat mode.`,
    ],
    [
      /^(ChatGPT|Gemini)の利用制限またはエラーで停止しました。(.*)$/,
      (_, a, b) => `Stopped due to a ${a} limit or error. ${b}`,
    ],
    [/^画像(\d+)を取得できません（(\d+)）。$/, (_, a, b) => `Could not download image ${a} (${b}).`],
  ];
  const fragments = {
    '検出方式：': 'Detection mode: ',
    '保存済み検出結果：': 'Cached detection: ',
    '直近の推論応答待ち ': 'Last inference response wait: ',
    保存時の: 'Cached ',
    前回の: 'Previous ',
    '（今回は推論なし）': ' (no inference this time)',
    '診断：': 'Diagnostics: ',
    '区間・経過': ' windows; elapsed ',
    秒: 's',
    '平均 前処理': 'Average preprocessing ',
    推論応答待ち: 'Inference response wait ',
    '切り出し/PNG': 'Crop/PNG',
    保存: 'Save',
    検出工程の実効: 'Effective detection time',
    '/区間': '/window',
    '前処理・切り出し・保存を含む': 'including preprocessing, cropping and saving',
    '並列×': ' concurrent × ',
    'スレッド・実行中': ' threads; running ',
    '並列・実行中': ' concurrent; running ',
    '（': ' (',
    '）': ')',
    '：': ': ',
    '・': ' / ',
    'キャッシュを読めないため通常処理します：': 'Cache unavailable; using normal processing: ',
    'キャッシュ保存に失敗しました：': 'Could not save cache: ',
  };
  const entries = Object.entries(en).sort((a, b) => b[0].length - a[0].length);
  function translate(value) {
    if (typeof value !== 'string' || !/[\u3000-\u30ff\u3400-\u9fff]/.test(value)) return value;
    const trimmed = value.trim();
    if (en[trimmed]) return value.replace(trimmed, en[trimmed]);
    for (const [re, fn] of patterns)
      if (re.test(trimmed)) return value.replace(trimmed, trimmed.replace(re, fn));
    let result = value;
    for (const [ja, english] of entries) result = result.split(ja).join(english);
    for (const [ja, english] of Object.entries(fragments)) result = result.split(ja).join(english);
    return result;
  }
  let language = 'ja';
  const roots = new Map(),
    originals = new WeakMap();
  function text(value) {
    return language === 'en' ? translate(value) : value;
  }
  function remember(node, key, value) {
    let records = originals.get(node);
    if (!records) {
      records = {};
      originals.set(node, records);
    }
    let item = records[key];
    if (!item || value !== item.rendered) item = records[key] = { source: value, rendered: value };
    return item;
  }
  function paint(root) {
    const visit = (node) => {
      if (node.nodeType === 3) {
        if (node.parentElement?.closest('script,style,textarea,[data-no-localize]')) return;
        const item = remember(node, 'text', node.nodeValue),
          next = text(item.source);
        item.rendered = next;
        if (node.nodeValue !== next) node.nodeValue = next;
        return;
      }
      if (node.nodeType === 1) {
        if (node.matches('script,style,[data-no-localize]')) return;
        for (const key of ['placeholder', 'title', 'alt']) {
          if (!node.hasAttribute(key)) continue;
          const item = remember(node, key, node.getAttribute(key)),
            next = text(item.source);
          item.rendered = next;
          if (node.getAttribute(key) !== next) node.setAttribute(key, next);
        }
        if (node.matches('textarea')) return;
      }
      for (const child of node.childNodes || []) visit(child);
    };
    visit(root);
    if (root.nodeType === 9) root.documentElement.lang = language;
    const selector = root.querySelector?.('#uiLanguage');
    if (selector) selector.value = language;
  }
  function setLanguage(value) {
    language = value === 'en' ? 'en' : 'ja';
    for (const root of roots.keys()) paint(root);
  }
  function attach(root) {
    if (roots.has(root)) return;
    let pending = false;
    const dirty = new Set();
    const observer = new MutationObserver((records) => {
      for (const r of records || [{ target: root }]) {
        if (r.type === 'childList') {
          for (const n of r.addedNodes) dirty.add(n);
        } else dirty.add(r.target);
      }
      if (pending || !dirty.size) return;
      pending = true;
      queueMicrotask(() => {
        pending = false;
        const targets = [...dirty];
        dirty.clear();
        for (const node of targets) paint(node);
      });
    });
    roots.set(root, observer);
    paint(root);
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['placeholder', 'title', 'alt'],
    });
  }
  const ready =
    typeof chrome === 'undefined'
      ? Promise.resolve()
      : chrome.storage.local
          .get({ uiLanguage: 'ja' })
          .then((saved) => setLanguage(saved.uiLanguage))
          .catch(() => {});
  if (typeof chrome !== 'undefined')
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'local' && changes.uiLanguage) setLanguage(changes.uiLanguage.newValue);
    });
  const api = {
    text,
    translate,
    attach,
    ready,
    setLanguage,
    get language() {
      return language;
    },
  };
  if (typeof module !== 'undefined') module.exports = api;
  else globalThis.MangaUI = api;
  if (
    typeof document !== 'undefined' &&
    typeof location !== 'undefined' &&
    location.protocol === 'chrome-extension:'
  )
    attach(document);
})();
