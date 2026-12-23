"use strict";
(()=>{
const cards=[{"id":"v68:B01-1","code":"B01","kp":"PHYS-009","name":"密度","level":1,"ctx":"兩間工廠各寄來一瓶液體，樣品量不同。","q":"比較兩種液體的密度，哪項資料最直接？","a":"每 1 mL 液體的質量","w":["整瓶液體的質量","每瓶液體的總體積","裝滿後瓶子和液體的總質量"],"tips":["取樣多也會比較重，先換算成每毫升再比。","體積只表示占多少空間，還缺質量。","容器本身也有質量，要先扣掉空瓶。"],"tags":["只比總質量","只看體積","忽略容器質量"],"why":"密度是單位體積的質量，將樣品換算到相同體積才能直接比較。","form":"基礎觀念"},{"id":"v68:B01-2","code":"B01","kp":"PHYS-009","name":"密度","level":2,"ctx":"空的調色杯質量 32 g。倒入 40 mL 墨水後，天平顯示 80 g。","q":"這批墨水的密度是多少？","a":"1.2 g/mL","w":["2.0 g/mL","0.8 g/mL","約 0.83 g/mL"],"tips":["80 g 包含杯子，不能直接拿來除。","32 g 是空杯質量，要用兩次讀數的差。","g/mL 的分子是質量，要算 48÷40。"],"tags":["忽略容器質量","把容器當樣品","密度分子分母顛倒"],"why":"墨水淨質量為 80－32＝48 g，再算 48÷40＝1.2 g/mL。","form":"生活應用"},{"id":"v68:B01-3","code":"B01","kp":"PHYS-009","name":"密度","level":3,"ctx":"回收站在室溫下抽測三片實心板材。\n板材　質量（g）　體積（cm³）\n甲　36　12\n乙　36　18\n丙　24　8","q":"哪些板材的密度相同，適合再做材質比對？","a":"甲與丙","w":["甲與乙","乙與丙","三者都不同"],"tips":["甲和乙雖然同為 36 g，體積卻不同。","乙平均每立方公分 2 g，丙則是 3 g。","質量和體積按相同比例改變時，兩者的比值不變。"],"tags":["只比總質量","未換算單位體積","忽略質量與體積成比例"],"why":"甲、乙、丙的密度依序為 3、2、3 g/cm³，仍需其他證據才能判定材質相同。","form":"圖表分析"},{"id":"v68:B01-4","code":"B01","kp":"PHYS-009","name":"密度","level":4,"ctx":"實驗結束後，校正紀錄顯示同一件樣品的質量和體積讀數都比真值高 10%。小組已用這兩筆讀數算出密度。","q":"忽略其他誤差，算出的密度和真實密度相比如何？","a":"相同，兩個讀數放大的倍數相同","w":["偏高，只要質量讀數偏高就會高估","偏低，只要體積讀數偏高就會低估","偏高 20%，兩項誤差相加"],"tips":["質量讀數放大時，體積讀數也放大了。","分母放大 1.1 倍時，分子也放大了 1.1 倍。","密度是兩個量的比值，不能直接把百分比相加。"],"tags":["只比總質量","只看體積","直接加總相對誤差"],"why":"讀得的質量和體積都是真值的 1.1 倍。計算質量除以體積時，上下的 1.1 互相約掉，密度仍正確。","form":"實驗判讀"},{"id":"v68:B01-5","code":"B01","kp":"PHYS-009","name":"密度","level":5,"ctx":"救援隊把兩種實心材料黏成一塊浮板。甲材 30 cm³、密度 0.4 g/cm³，乙材 10 cm³、密度 2.0 g/cm³。忽略膠、空隙及吸水，淡水密度為 1.0 g/cm³。","q":"在足夠深的淡水中，自由靜置後浮板會如何？","a":"平均密度 0.8 g/cm³，會漂浮","w":["平均密度 1.2 g/cm³，會下沉","平均密度 0.8 g/cm³，會下沉","乙材比水密度大，整塊必下沉"],"tips":["兩材體積不同，不能把密度相加直接除以 2。","平均密度比水小，完全沒入前就能排開等重的水。","兩材黏在一起，要比較整塊浮板的平均密度。"],"tags":["直接平均不同體積的密度","浮沉方向顛倒","以局部代替整體"],"why":"總質量為 30×0.4＋10×2.0＝32 g，體積為 40 cm³。平均密度 0.8 g/cm³ 小於淡水密度。","form":"會考素養"},{"id":"v68:B07-1","code":"B07","kp":"PHYS-063","name":"壓力","level":1,"ctx":"調查員提著樣品袋，袋重不變，換上能增加手掌接觸面積的寬軟墊。","q":"手掌比較不痛，最合理的解釋是什麼？","a":"相同的力分散在較大的面積上","w":["軟墊讓袋重減少","袋重不變，平均壓力也不變","接觸面積越大，平均壓力越大"],"tips":["軟墊只改變受力分布。","還要看有多少面積分攤這個力。","面積在分母，面積越大，每單位面積分到的力越小。"],"tags":["誤認分散能減重","只看總力","壓力隨面積同增"],"why":"平均壓力等於垂直作用力除以接觸面積。力不變時，接觸面積變大，壓力變小。","form":"基礎觀念"},{"id":"v68:B07-2","code":"B07","kp":"PHYS-063","name":"壓力","level":2,"ctx":"清掃機器人重 60 N，以四輪靜放在水平地面。每輪接觸面積均為 5 cm²，機身不碰地。","q":"四輪對地面的平均壓力是多少？","a":"3 N/cm²","w":["12 N/cm²","15 N/cm²","0.75 N/cm²"],"tips":["整台重量要配四輪總面積。","60÷4 是每輪平均受力，還要除以面積。","若先把力分給四輪，每輪的力只能再除以單輪面積。"],"tags":["漏算部分接觸面積","力與壓力混用","重複分攤作用力"],"why":"四輪總接觸面積為 4×5＝20 cm²，所以平均壓力為 60÷20＝3 N/cm²。","form":"生活應用"},{"id":"v68:B07-3","code":"B07","kp":"PHYS-063","name":"壓力","level":3,"ctx":"軟陶工作室測試垂直按壓的印章。\n印章　施力（N）　面積（cm²）\n甲　12　3\n乙　12　4\n丙　16　8\n丁　24　12","q":"哪兩款印章的平均壓力相同？","a":"丙與丁","w":["甲與乙","甲與丁","乙與丙"],"tips":["甲和乙的施力雖相同，接觸面積卻不同。","丁的施力是甲的 2 倍，面積卻是 4 倍。","乙到丙的面積變為 2 倍，力卻沒有變為 2 倍。"],"tags":["只看總力","忽略面積比例","忽略施力比例"],"why":"各印章的力除以面積，依序為 4、3、2、2 N/cm²。丙和丁的比值相同。","form":"圖表分析"},{"id":"v68:B07-4","code":"B07","kp":"PHYS-063","name":"壓力","level":4,"ctx":"儀器重 20 N，原有四隻相同的平底支腳。加上 10 N 砝碼後，改用三隻同款支腳穩穩支撐。各腳底面完全貼地，支腳重量忽略。","q":"儀器對地面的平均壓力變為原來的幾倍？","a":"2 倍","w":["1.5 倍","1.125 倍","4/3 倍"],"tips":["除了加重，還有一隻腳不再分攤重量。","面積縮小會使壓力增大，應除以 3/4。","還要乘上總力增加的倍數。"],"tags":["只看總力","壓力隨面積同增","只看接觸面積"],"why":"總力變為 30÷20＝1.5 倍，接觸面積剩下 3/4。壓力變為 1.5÷（3/4）＝2 倍。","form":"實驗判讀"},{"id":"v68:B07-5","code":"B07","kp":"PHYS-063","name":"壓力","level":5,"ctx":"攝影隊的空架重 180 N，器材重 120 N，共用三塊相同的長方形墊板平均承重。墊板寬 4 cm，底面完全貼地，重量忽略。每塊板對地的平均壓力不得超過 2 N/cm²。","q":"若長度只能取整數公分，墊板最少要做多長？","a":"13 cm","w":["12 cm","38 cm","8 cm"],"tips":["長 12 cm 時面積只有 48 cm²，低於所需的 50 cm²。","三塊板共同承重，不能把 300 N 全算在一塊板上。","空架與器材的重量應先相加。"],"tags":["忽略上限條件","漏算部分接觸面積","漏算器材重量"],"why":"每塊分到（180＋120）÷3＝100 N，面積至少為 100÷2＝50 cm²。長度至少為 50÷4＝12.5 cm，取整數須達 13 cm。","form":"會考素養"},{"id":"v68:B08-1","code":"B08","kp":"PHYS-074","name":"浮力","level":1,"ctx":"池面有兩個自由靜浮的密封浮標。甲重 4 N、乙重 6 N，都沒有繫繩或碰底。","q":"池水對兩個浮標的浮力有何差異？","a":"乙比甲多受 2 N 浮力","w":["兩者浮力一樣大","甲比乙多受 2 N 浮力","浮標不動，浮力都是零"],"tips":["同池的浮標也能排開不同量的水。","較輕的浮標只需較小的浮力就能平衡。","不動時向上的浮力仍要平衡重力。"],"tags":["同水域浮力必相等","浮力與重量反向","合力為零等於無力"],"why":"靜浮時浮力和重力大小相等，甲受 4 N 浮力，乙受 6 N 浮力，差 2 N。","form":"基礎觀念"},{"id":"v68:B08-2","code":"B08","kp":"PHYS-074","name":"浮力","level":2,"ctx":"防水盒裝著感測器，靜浮時排開 280 mL 淡水。空盒質量 95 g，水的密度為 1 g/mL，忽略空氣質量。","q":"取出感測器放上天平，應讀到多少？","a":"185 g","w":["280 g","375 g","95 g"],"tips":["280 g 是盒子加感測器的總質量。","排水量已經反映盒子質量，應扣掉盒子。","95 g 只是空盒的質量。"],"tags":["混淆總質量與載重","重複計算容器","把容器當樣品"],"why":"整盒漂浮時總質量等於排開的水質量 280 g。扣掉空盒，感測器為 280－95＝185 g。","form":"生活應用"},{"id":"v68:B08-3","code":"B08","kp":"PHYS-074","name":"浮力","level":3,"ctx":"同一支密度計直立靜浮於三杯液體，沒有碰壁或觸底。\n液體　排開體積（mL）\n甲　40\n乙　50\n丙　60","q":"將液體密度由大到小排列，應是哪一組？","a":"甲＞乙＞丙","w":["丙＞乙＞甲","甲＝乙＝丙","丙＞甲＞乙"],"tips":["排開質量固定時，體積越大，密度越小。","排開質量相同，排開的體積卻不同。","試把相同質量分別除以 40、50、60。"],"tags":["排開越多液體越密","混淆等質量與等密度","忽略密度與體積反比"],"why":"密度計質量固定，三次排開的液體質量都一樣。排開體積最小的甲密度最大。","form":"圖表分析"},{"id":"v68:B08-4","code":"B08","kp":"PHYS-074","name":"浮力","level":4,"ctx":"水盆中有一只靜浮的金屬小碗，把碗捏成緊實的一團再放回盆中，金屬沉底，沒有氣泡。前後水未濺出，金屬質量不變。","q":"和小碗漂浮時相比，最後的水位如何改變？","a":"下降，沉底後排水體積較小","w":["不變，金屬質量相同","升高，金屬全部沒入水中","不變，同一盆水給的浮力固定"],"tips":["沉底後盆底也提供支持力，排水重量不再等於金屬重量。","小碗雖只部分浸水，卻能把水擋在碗外。","浮力還與排水體積有關。"],"tags":["把漂浮條件套到沉底","只看浸入比例","同水域浮力必相等"],"why":"漂浮時排開與碗等重的水。金屬團密度比水大，沉底後排開的體積較少，水位下降。","form":"實驗判讀"},{"id":"v68:B08-5","code":"B08","kp":"PHYS-074","name":"浮力","level":5,"ctx":"浮臺連同設備共重 500 N，原先靜浮在淡水上。岸上吊臂改以 120 N 的力向上拉住設備，設備仍坐在臺上，整體重新靜止。每公升淡水重 10 N。","q":"浮臺此時排開多少公升淡水？","a":"38 L","w":["50 L","62 L","12 L"],"tips":["水只需承擔剩餘重量。","向上拉與浮力同方向。","12 L 是減少量，應從 50 L 扣去。"],"tags":["漏算外力支持","拉力方向顛倒","變化量當最終值"],"why":"浮力與吊臂拉力合計 500 N，故浮力為 380 N。每公升水重 10 N，排水量為 38 L。","form":"會考素養"},{"id":"v68:B10-1","code":"B10","kp":"PHYS-128","name":"並聯電路","level":1,"ctx":"兩顆規格不同的小燈泡各自接在同一穩定電源的正負兩端，兩燈都亮著。忽略導線電阻。","q":"只憑這個接法，能確定哪一件事？","a":"兩燈的端電壓相同","w":["兩燈電流相同","每燈分得一半電源電壓","幹線電流等於任一燈的電流"],"tips":["電壓相同時，電阻也要相同才會分到相同電流。","每顆燈都直接跨接電源的兩端。","兩燈都通電，幹線須供應兩支路的電流。"],"tags":["並聯必均分電流","並聯誤當分壓","幹線只計單一支路"],"why":"各燈跨接相同兩點，故端電壓相同。支路電流要看各自的電阻。","form":"基礎觀念"},{"id":"v68:B10-2","code":"B10","kp":"PHYS-128","name":"並聯電路","level":2,"ctx":"兩個相同的迷你風扇並聯於穩定電源，運轉條件相同。只有這兩個負載，幹線電流 0.8 A。","q":"通過其中一個風扇的電流是多少？","a":"0.4 A","w":["0.8 A","1.6 A","0.2 A"],"tips":["幹線電流包含兩條支路。","0.8 A 已是合計值，要求一條應做除法。","分兩路只需除以 2 一次。"],"tags":["支路電流等於幹線","重複加總支路","電流重複平分"],"why":"兩風扇規格、運轉條件與端電壓都相同，電流各為 0.8÷2＝0.4 A。","form":"生活應用"},{"id":"v68:B10-3","code":"B10","kp":"PHYS-128","name":"並聯電路","level":3,"ctx":"電路板上三個電阻各自並聯於定電壓電源，沒有其他負載。忽略導線電阻。\n位置　電流（A）　電壓（V）\n甲　0.2　6\n乙　0.3　？\n丙　0.1　6","q":"乙的端電壓和幹線電流分別是多少？","a":"6 V、0.6 A","w":["3 V、0.6 A","6 V、0.3 A","6 V、0.2 A"],"tips":["乙也跨接與甲、丙相同的兩點。","0.3 A 只有乙的電流。","幹線要算總和，0.2 A 是平均值。"],"tags":["並聯誤當分壓","幹線只計單一支路","平均電流當總電流"],"why":"三個電阻共用電源兩端，乙端電壓也是 6 V。幹線電流為 0.2＋0.3＋0.1＝0.6 A。","form":"圖表分析"},{"id":"v68:B10-4","code":"B10","kp":"PHYS-128","name":"並聯電路","level":4,"ctx":"兩個不同的定值電阻並聯於穩定電源。三個理想安培計分別裝在幹線和兩支路，記錄表只剩 0.15 A、0.35 A、0.50 A 三筆讀數，測量位置已模糊。","q":"哪個讀數屬於電阻較大的支路？","a":"0.15 A","w":["0.35 A","0.50 A","兩支路各為 0.25 A"],"tips":["電壓固定時，電阻在分母。","0.50 A 是另兩個讀數的和，屬於幹線。","兩支路電阻不同，不能平分總電流。"],"tags":["電阻越大電流越大","支路電流等於幹線","並聯必均分電流"],"why":"0.15＋0.35＝0.50，故 0.50 A 屬幹線。並聯電壓相同，依 I＝V/R，大電阻對應小電流 0.15 A。","form":"實驗判讀"},{"id":"v68:B10-5","code":"B10","kp":"PHYS-128","name":"並聯電路","level":5,"ctx":"展場模型以恆定 12 V 供電，幹線允許最大電流為 2.0 A。現有兩條並聯支路各用 0.5 A 和 0.7 A。再把數個 60 Ω 的定值電阻並聯，每個各成一條支路，忽略導線電阻。","q":"不超出幹線限制時，最多可以再接幾個這樣的電阻？","a":"4 個","w":["10 個","6 個","3 個"],"tips":["原有負載要先扣除。","1.2 A 是用量，剩下 0.8 A 可用。","可以剛好達到 2.0 A。"],"tags":["忽略原有負載","用量與餘額混淆","上限排除等號"],"why":"原總電流 1.2 A，還能增加 0.8 A。每個電阻通過 12÷60＝0.2 A，最多接 4 個。","form":"會考素養"},{"id":"v68:B15-1","code":"B15","kp":"PHYS-036","name":"凸透鏡成像","level":1,"ctx":"同學說在凸透鏡後方看見了清楚的樹葉影像，想確認是否成了實像。","q":"哪個操作結果最能直接證明是實像？","a":"在像的位置放白紙，紙上出現清晰葉脈","w":["透過透鏡看見放大的葉片","眼睛靠近透鏡時看見葉脈","拿掉白紙後，樹葉仍在原處"],"tips":["放大像也可能是虛像，還要看能否直接投影。","眼睛看得到的像有實像也有虛像。","樹葉位置不能證明光線是否會聚成像。"],"tags":["放大就一定是實像","眼睛可見即實像","混淆物體和像"],"why":"實像由光線實際會聚形成，將白紙放在成像處就能接到清晰的葉脈。","form":"基礎觀念"},{"id":"v68:B15-2","code":"B15","kp":"PHYS-036","name":"凸透鏡成像","level":2,"ctx":"社團用單一凸透鏡把透明箭頭圖卡投到白幕。圖卡上的箭頭斜指左上方，沒有其他鏡片或反射鏡。看圖卡與白幕時都沿光前進的方向觀察。","q":"白幕上清晰的箭頭會指向哪裡？","a":"右下方","w":["左下方","右上方","左上方"],"tips":["除了上下顛倒，還要把左右對調。","除了左右對調，上下也會顛倒。","單一凸透鏡形成的實像是倒立的。"],"tags":["實像只上下顛倒","實像只左右顛倒","誤認投影正立"],"why":"上下與左右都對調，等同在圖卡平面內轉 180°，左上箭頭就指向右下。","form":"生活應用"},{"id":"v68:B15-3","code":"B15","kp":"PHYS-036","name":"凸透鏡成像","level":3,"ctx":"同一凸透鏡將不同大小的圖卡清楚投在白幕上。表內高度均取正值。\n圖卡　物高（cm）　像高（cm）\n甲　2　6\n乙　8　8\n丙　12　9","q":"哪一張圖卡當時位於一倍和兩倍焦距之間？","a":"只有甲","w":["只有乙","只有丙","甲和乙"],"tips":["乙的物與像等大，對應兩倍焦距處。","丙的像最高，卻比原圖小。","兩倍焦距是邊界，等大的乙不在兩者之間。"],"tags":["混淆等大與放大","只看像的大小","忽略焦距範圍邊界"],"why":"物距介於一倍和兩倍焦距時，實像放大。甲、乙、丙的像高各是物高的 3、1、0.75 倍，僅甲符合。","form":"圖表分析"},{"id":"v68:B15-4","code":"B15","kp":"PHYS-036","name":"凸透鏡成像","level":4,"ctx":"發光字卡經一片凸透鏡在白屏上形成清晰實像。各物位置不變，用黑紙緊貼透鏡遮住上半部。原先字卡上每一點的光都能通過透鏡的上下兩半。","q":"遮住後，白屏上的字會如何改變？","a":"字仍完整，整體變暗","w":["只剩上半個字","只剩下半個字","字仍完整，亮度不變"],"tips":["倒立不代表透鏡下半部只能形成字的上半部。","透鏡下半部也能收到字卡上半部的光。","每個物點能通過的光量都減少。"],"tags":["誤把倒立當分區成像","透鏡與像上下對應","忽略通光量"],"why":"字卡每一點都有光從透鏡下半部到達原成像位置，字仍完整。通過的光減少，亮度下降。","form":"實驗判讀"},{"id":"v68:B15-5","code":"B15","kp":"PHYS-036","name":"凸透鏡成像","level":5,"ctx":"同一薄凸透鏡用來製作拍攝模型。物距為 18 cm 時，白屏上出現放大的像。物距改為 30 cm 時，白屏上改為縮小的像。每次都調整白屏至清晰。","q":"哪個焦距同時符合兩次觀察？","a":"12 cm","w":["8 cm","15 cm","20 cm"],"tips":["18 cm 超過兩倍焦距，第一次會縮小。","30 cm 剛好是兩倍焦距，應成等大的像。","18 cm 在焦點內，只會形成放大虛像，白屏接不到。"],"tags":["兩倍焦距外誤判放大","忽略焦距範圍邊界","放大就一定是實像"],"why":"18 cm 處成放大實像，故焦距大於 9 cm 且小於 18 cm。30 cm 處成縮小實像，焦距小於 15 cm。合併後為 9 cm＜焦距＜15 cm。","form":"會考素養"},{"id":"v68:B01-6","code":"B01","kp":"PHYS-009","name":"密度","level":1,"ctx":"麵糰裝在有彈性的密封袋內發酵，整袋體積膨脹為原來的 2 倍。袋子沒有破損，過程中沒有物質進出。","q":"整袋的平均密度變成原來的幾倍？","a":"二分之一倍","w":["1 倍，因為總質量不變","2 倍，因為體積加倍","要數過氣泡才能判斷"],"tips":["整袋雖然一樣重，占的空間卻變大了。","質量固定時，占的空間越大，每單位體積的質量越小。","比較整袋的平均密度只需要總質量和總體積的變化。"],"tags":["只比總質量","誤認密度隨體積同增","誤認需知道氣泡數"],"why":"整袋質量不變，體積變為 2 倍。相同的質量分布在兩倍大的空間內，平均密度減半。","form":"生活應用"},{"id":"v68:B01-7","code":"B01","kp":"PHYS-009","name":"密度","level":1,"ctx":"天平上放了相同的空量筒，各裝 20 mL 液體。甲這端下沉，乙這端上升，天平原本已調平。","q":"不用讀取砝碼，你能判斷什麼？","a":"甲液體的密度較大","w":["乙液體的密度較大","兩者密度相同","量筒沒拿走就不能比"],"tips":["下沉一端的總質量較大。","同體積卻有不同質量。","兩量筒空重相等，不影響大小次序。"],"tags":["天平方向反判","只看體積","未辨認相同容器可抵消"],"why":"體積相同且容器一樣重，天平較重的一邊，液體的單位體積質量也較大。","form":"基礎觀念"},{"id":"v68:B01-8","code":"B01","kp":"PHYS-009","name":"密度","level":2,"ctx":"把未吸水的陶片放入量筒，水面從 46 mL 升到 58 mL。陶片質量 30 g，完全浸沒且沒有氣泡。","q":"應選哪個式子算出陶片的密度？","a":"30÷（58－46）","w":["30÷58","（58－46）÷30","30×（58－46）"],"tips":["58 還包括原本量筒內的水。","密度以每單位體積的質量表示。","已知質量與體積，要求的是兩者的比值。"],"tags":["未扣起始讀數","密度分子分母顛倒","誤用質量公式"],"why":"增加的體積為 12 cm³，密度為 30÷12＝2.5 g/cm³。","form":"實驗判讀"},{"id":"v68:B07-6","code":"B07","kp":"PHYS-063","name":"壓力","level":1,"ctx":"物流站的甲、乙兩件包裹分別平放在水平秤臺上。甲的接觸面積是乙的 2 倍，感測器卻顯示兩者的平均壓力相同。","q":"沒有其他支撐時，甲的重量是乙的幾倍？","a":"2 倍","w":["二分之一倍","1 倍","還要知道包裹的密度"],"tips":["每平方公分承受的力相同，甲接觸的面積比較大。","相同的是單位面積受力，還要把整個接觸面的力加總。","已知平均壓力和接觸面積的關係，就能比較兩件包裹的重量。"],"tags":["施力與面積比例反判","力與壓力混用","混淆密度與壓力"],"why":"重量等於平均壓力乘以接觸面積。甲的每平方公分受力和乙一樣，接觸面積是 2 倍，所以重量也是 2 倍。","form":"生活應用"},{"id":"v68:B07-7","code":"B07","kp":"PHYS-063","name":"壓力","level":1,"ctx":"用手把一個圖釘壓進軟木板。圖釘尖端面積遠小於釘帽。忽略圖釘重量，緩慢按壓時兩端傳遞的力大小相同。","q":"哪一端的接觸面承受較大的平均壓力？","a":"尖端接觸的木板","w":["釘帽接觸的手指","兩端一樣","兩端都是零"],"tips":["釘帽較寬，會分散受力。","兩端傳遞的力相同，每單位面積分到的力卻不同。","即使受力平衡，接觸面仍有作用力。"],"tags":["壓力隨面積同增","只看總力","合力為零等於無力"],"why":"相同大小的力作用在較小的面積上，平均壓力較大，尖端容易刺入軟木。","form":"基礎觀念"},{"id":"v68:B07-8","code":"B07","kp":"PHYS-063","name":"壓力","level":2,"ctx":"搬運時，用兩條寬度相同的背帶平均分攤箱重。每條與肩膀接觸的長度相同，肩膀近似水平。","q":"若改用一條同長、寬度為原來兩倍的背帶，肩膀受到的平均壓力如何改變？","a":"維持不變","w":["減半","加倍","變為四分之一"],"tips":["原來有兩條接觸面，不能只拿一條來比。","一條新背帶的接觸面積已是舊單條的兩倍。","請用全部重量和總接觸面積各算一次。"],"tags":["漏算部分接觸面積","只看背帶條數","重複分攤作用力"],"why":"兩條舊帶的面積和一條加寬新帶相等，箱重也相同，故平均壓力不變。","form":"實驗判讀"},{"id":"v68:B08-6","code":"B08","kp":"PHYS-074","name":"浮力","level":1,"ctx":"泳池中，一顆球原本自由漂浮。小妤用手持續向下施力，把球壓得更深並保持靜止，球未碰池壁或池底。","q":"手仍往下壓時，水對球的浮力和球的重量相比如何？","a":"浮力大於球重","w":["浮力等於球重","浮力小於球重","球靜止，浮力是零"],"tips":["除了球重，還有手往下壓的力要平衡。","手和重力都往下，向上的浮力要同時平衡這兩個力。","靜止時各力互相平衡，每個力仍可存在。"],"tags":["忽略外力仍套用靜浮條件","按壓方向顛倒","合力為零等於無力"],"why":"球靜止時，向上的浮力等於向下的球重加上手施加的力。手仍施力，所以浮力大於球重。","form":"生活應用"},{"id":"v68:B08-7","code":"B08","kp":"PHYS-074","name":"浮力","level":1,"ctx":"甲球在清水中自由靜浮，乙球在密度較大的鹽水中自由靜浮。兩球排開的液體體積恰好相等。","q":"哪一顆球比較重？","a":"乙球較重，因為它排開的液體較重","w":["兩球一樣重，因為排開的體積相同","甲球較重，因為清水密度較小","要先知道兩球露出水面的體積"],"tips":["體積相同的清水和鹽水，質量不同。","相同體積下，密度較大的液體質量較大。","自由靜浮時，由排開的液體就能比較兩球的重量。"],"tags":["混淆排水質量與體積","密度與質量反向","混淆露出與排開體積"],"why":"自由靜浮的球和它排開的液體等重。同體積下，鹽水比清水重，所以乙球比甲球重。","form":"基礎觀念"},{"id":"v68:B08-8","code":"B08","kp":"PHYS-074","name":"浮力","level":2,"ctx":"甲、乙兩塊防水泡棉各自在水槽中靜浮，分別排開 120 mL 和 80 mL 的水。把乙完整疊到甲上方，乙不碰水，甲仍自由漂浮。","q":"疊好後，甲浸在水裡的部分占多少體積？","a":"200 mL","w":["120 mL","80 mL","40 mL"],"tips":["雖然乙沒有碰水，甲仍要支撐乙的重量。","80 mL 是乙的重量造成的額外排水量。","乙的重量加在甲上，水要支撐的總重量增加了。"],"tags":["忽略上方載重","變化量當最終值","浮力與重量反向"],"why":"甲現在要排開與兩塊泡棉總重相等的水。水的密度相同，所以排水體積為 120＋80＝200 mL，也就是甲浸在水裡的體積。","form":"實驗判讀"},{"id":"v68:B10-6","code":"B10","kp":"PHYS-128","name":"並聯電路","level":1,"ctx":"校慶攤位要讓三台標示 6 V 的小風扇各自並聯在同一組電池兩端。每顆理想電池提供 1.5 V，所有電池同向串聯，忽略導線電阻。","q":"要讓三台風扇都在標示電壓下運轉，電池組需要幾顆電池？","a":"4 顆","w":["3 顆","12 顆","1 顆"],"tips":["電池顆數取決於所需電壓，不能直接照風扇台數決定。","三台風扇並聯，各自都能取得整組電壓，電池組不必提供 18 V。","一顆電池只能提供 1.5 V，尚未達到 6 V。"],"tags":["電池顆數等於負載數","並聯誤當分壓","忽略單顆電池電壓"],"why":"風扇並聯時，每台兩端的電壓都等於電池組電壓。電池組只需提供 6 V，同向串聯 6÷1.5＝4 顆即可。","form":"生活應用"},{"id":"v68:B10-7","code":"B10","kp":"PHYS-128","name":"並聯電路","level":1,"ctx":"在一個接點，電流由幹線流入，分成甲、乙兩條路，沒有其他分岔。","q":"甲支路電流已知大於零，哪個敘述必定成立？","a":"幹線電流大於乙支路電流","w":["幹線電流等於乙支路電流","甲乙兩支路電流必定相同","幹線電流小於乙支路電流"],"tips":["幹線還供應甲支路。","兩路未必有相同電阻。","流入的電流要供應兩路。"],"tags":["幹線只計單一支路","並聯必均分電流","幹線與支路大小反判"],"why":"幹線電流等於甲加乙。因為甲大於零，總和必定大於乙。","form":"基礎觀念"},{"id":"v68:B10-8","code":"B10","kp":"PHYS-128","name":"並聯電路","level":2,"ctx":"模型屋的電熱片和小燈並聯接在定電壓電源上，只有這兩路。電熱片關閉前幹線電流為 1.1 A，關閉後小燈仍亮，幹線電流為 0.3 A。小燈電阻保持不變。","q":"關閉前通過電熱片的電流是多少？","a":"0.8 A","w":["1.1 A","0.3 A","1.4 A"],"tips":["1.1 A 還包括燈的電流。","關閉後的電流只經過燈。","原讀數本來就是合計，應該相減。"],"tags":["支路電流等於幹線","混淆關閉支路","重複加總支路"],"why":"小燈的端電壓和電阻都不變，電流維持 0.3 A。由關閉前的總電流扣掉小燈電流，得 1.1－0.3＝0.8 A。","form":"生活應用"},{"id":"v68:B15-6","code":"B15","kp":"PHYS-036","name":"凸透鏡成像","level":1,"ctx":"天文社用一片凸透鏡當鏡頭，拍攝夜空中極遠的星星。來自這顆星星的光可視為平行於鏡頭主軸的光束。","q":"要拍到清晰的星點，感光元件的中心應放在哪裡？","a":"鏡頭後方的焦點","w":["鏡頭後方兩倍焦距處","緊貼鏡頭後表面","鏡頭朝向星星那一側的焦點"],"tips":["物體在兩倍焦距處，像才會落在另一側的兩倍焦距處。","光穿過凸透鏡後，還要前進一段距離才會會聚。","入射光由星星射向鏡頭，穿過鏡頭後才會會聚成實像。"],"tags":["混淆遠物與兩倍焦距成像","忽略光線會聚距離","物側與像側反判"],"why":"平行於主軸的光束通過凸透鏡後，會聚在另一側的焦點。將感光元件中心放在這裡，就能接到清晰的星點實像。","form":"生活應用"},{"id":"v68:B15-7","code":"B15","kp":"PHYS-036","name":"凸透鏡成像","level":1,"ctx":"投影時，發光圖卡和凸透鏡保持不動，在白屏上看見清晰倒像。現在只把白屏拿掉。","q":"原本白屏所在的位置會如何？","a":"光線仍會聚成像","w":["像會移到圖卡上","實像會變成虛像","像會自動變正立"],"tips":["物和透鏡的位置都沒有改變。","光線是否實際會聚才是判準。","移除白屏不會改變光的行進方向。"],"tags":["混淆物體和像","把屏幕當成成像條件","誤認投影正立"],"why":"白屏使人方便看到像，光線原本就經透鏡會聚，移走白屏也仍會聚。","form":"基礎觀念"},{"id":"v68:B15-8","code":"B15","kp":"PHYS-036","name":"凸透鏡成像","level":2,"ctx":"拍照模型的凸透鏡焦距為 10 cm，圖卡放在透鏡前方 20 cm 處，在另一側可接到清晰的像。","q":"如果圖卡高度為 4 cm，像高為多少？","a":"4 cm","w":["2 cm","8 cm","接不到實像"],"tips":["超過兩倍焦距才會縮小。","物體剛好在兩倍焦距，不在一倍到兩倍之間。","20 cm 大於焦距，成像可以落在白屏上。"],"tags":["兩倍焦距誤判縮小","混淆等大與放大","忽略焦距範圍邊界"],"why":"物距恰為兩倍焦距，實像倒立且等大，像高為 4 cm。","form":"生活應用"}];
function make68(cards){
'use strict';
const ranks=['R','SR','SSR','UR','EX'],labels=['尚未探索','疑似迷思','待確認','基礎掌握','穩定掌握','跨題型精熟','高階挑戰完成'];
const forms=['基礎觀念','生活應用','圖表分析','實驗判讀','會考素養'];
const clean=x=>String(x??'').normalize('NFKC').toLowerCase().replace(/[\s\u200b-\u200f\uFEFF，,、。:：；;!?！？「」『』"'《》]/gu,'');
const pattern=x=>clean(x).replace(/\d+(?:\.\d+)?/g,'#');
const keys=q=>{
const stem=clean(q.q),scene=clean(q.ctx),t=pattern(q.q),p=pattern(q.ctx);
const k=['i'+q.id,'q'+scene+'|'+stem,'t'+p+'|'+t];
if(t.length>=14 || !scene)k.push('s'+t);
if(q.template) k.push('f'+q.template);
if(q.case66) k.push('c'+q.case66);
return k;
};
const names=new Map(), byID=new Map(), prints=new Map();
for (const item of cards){
if(!item.id||!item.kp||!item.code||!item.q||!item.a||item.w.length!==3||new Set([item.a,...item.w].map(clean)).size!==4||byID.has(item.id)) throw Error('請檢查題目 '+item.id);
const q={...item,level:item.level||Math.max(1,forms.indexOf(item.form)+1)};
if(!ranks[q.level-1])throw Error('無效難度');
names.set(q.kp,{kp:q.kp,name:q.name,station:q.name,code:q.code});byID.set(q.id,q);prints.set(q.id,keys(q));
}
const all=[...byID.values()], empty=()=>({v:68,used:[],stamps:[],log:[]}), day=86400000;
const nextDay=(ms,n)=>Math.floor((ms+28800000)/day)*day-28800000+day*n;
function status(mem,kp) {
const observations=mem.log.filter(x=>byID.get(x.id)?.kp===kp);
const distinct=new Set(),valid=new Set(),errors=new Map();
let level=1,chain=0,right=0,due=0,step=0,tag='',tip='',lastWrong=0,fast=0,usedHint=0,top=0;
for(const a of observations){
const q=byID.get(a.id);
distinct.add(q.form);
if(a.ok)right++;
if(a.fast)fast++;
if(a.help)usedHint++;
if(!a.ok){
chain=0;valid.clear();top=0;step=0;
level=Math.max(1,Math.min(level,q.level)-1);
tag=a.tag||'';tip=a.tip;lastWrong=a.time;due=nextDay(a.time,1);
if(tag)errors.set(tag,(errors.get(tag)||0)+1);
// 同站換了另一種錯法，原先尚未釐清的迷思仍須保留。
if((errors.get(tag)||0)<2){
  const active=[...errors].filter(([,n])=>n>=2).sort((a,b)=>b[1]-a[1])[0];
  if(active)tag=active[0];
}
} else if(a.help || a.fast){
chain=0;valid.clear();top=0;
if(!due){lastWrong=a.time;step=0;due=nextDay(a.time,1);}
if(!tag)tip=a.help?'下一題先試著自己列出已知條件。':'之後換個情境，再確認一次。';
} else {
valid.add(q.form);top=Math.max(top,q.level);chain++;
if(q.level>=level && (!tag || (chain>=2 && valid.size>=2)))level=Math.min(5,level+1);
if(due && a.time>=due){
step++;due=step===4?0:nextDay(lastWrong||observations[0].time,[1,3,7,14][step]);
if(due && due<=a.time)due=nextDay(a.time,1);
}
if(chain>=2 && valid.size>=2) {tag='';tip='';errors.clear();}
else if(!tag)tip='';
}
}
let hits=errors.get(tag)||0;
let state=observations.length===0?0:hits>=2?1:tag||!chain?2:chain>=4&&valid.size>=3&&top===5?6:chain>=3&&valid.size>=3?5:chain>=2&&valid.size>=2?4:3;
return {level,seen:observations.length,right,tag,tip,hits,due,state,forms:distinct.size,fast,usedHint,chain,step};
}
function history(mem){
const blocked=new Set(mem.stamps);
for (const id of mem.used) for(const key of prints.get(id)||['i'+id])blocked.add(key);
return blocked;
}
function fresh(mem,filter='',blocked=history(mem)){
return all.filter(q=>(!filter||q.code===filter||q.kp===filter)&&!prints.get(q.id).some(k=>blocked.has(k)));
}
const list=mem=>[...names.values()].map(n=>({...n,...status(mem,n.kp)}));
function next(mem,filter='',now=Date.now()){
const last=mem.log.at(-1), previous=byID.get(last?.id);
const stats=new Map(list(mem).map(s=>[s.kp,s]));
const recent=mem.used.slice(-2).map(id=>byID.get(id)?.kp);
let winner=null,best=-Infinity;
for(const q of fresh(mem,filter)){
const s=stats.get(q.kp);
const probe=!!s.tag && q.level<=s.level+1 && q.tags?.includes(s.tag);
const due=s.due>0 && s.due<=now;
const need=s.seen && [1,2].includes(s.state);
let priority=(due?200:0)+(need?55:0)+(probe?18:0)-Math.min(s.seen,16)*4-Math.abs(q.level-s.level)*11;
if(!filter && previous?.kp===q.kp && (recent.every(x=>x===q.kp)&&recent.length===2 || last.ok)) priority-= 90;
if(previous?.form===q.form)priority-=2;
if(priority>best) {winner=q;best=priority;}
}
return winner;
}
function reserve(mem,id) {
const q=byID.get(id);
const blocked=history(mem);if(!q || prints.get(id).some(k=>blocked.has(k)))return false;
mem.used.push(id);mem.stamps.push(...prints.get(id));
return true;
}
function mark(mem,id,answer,opts={}){
const q=byID.get(id);
if(!q||!mem.used.includes(id)||mem.log.some(a=>a.id===id))return null;
const opt=[q.a,...q.w].findIndex(v=>v===answer);
const timeout=!!opts.timeout;
if(opt<0&&!timeout)throw Error('找不到原選項');
const ok=!timeout&&opt===0,ms=Math.min(3600000,Math.max(0,Math.round(opts.ms||0)));
const fast=!!(ok && ms<1800);
const tag=(!ok&&!timeout?q.tags?.[opt-1]:'')||'';
const tip=timeout?'這題時間到了，先整理條件再試新題。':ok?(opts.help?'答對了。下一題先不看提示。':fast?'本題答對，會再換情境確認。':''):(q.tips?.[opt-1]||q.why);
const entry={id,option:timeout?-1:opt,ok,time:opts.time??Date.now(),ms,fast,help:!!opts.help,timeout,tag,tip};
mem.log.push(entry);return entry;
}
function options(q,random=Math.random){
const items=[q.a,...q.w];for(let i=items.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;
}
function check(mem){
if(!mem||mem.v!==68||!Array.isArray(mem.log)||!Array.isArray(mem.used)||new Set(mem.used).size!==mem.used.length||new Set(mem.log.map(a=>a.id)).size!==mem.log.length||mem.log.some(a=>!mem.used.includes(a.id)))throw Error('紀錄格式異常，已停止出題。');
if(!Array.isArray(mem.stamps)||mem.stamps.some(x=>typeof x!=='string')||mem.used.some(id=>!mem.stamps.includes('i'+id))||mem.log.some(a=>!byID.has(a.id)||typeof a.ok!=='boolean'||!Number.isFinite(a.time)))throw Error('紀錄不完整，暫停出題。');
return mem;
}
return {empty,check,keys,history,fresh,next,reserve,mark,status,list,options,ranks,labels,byID,all};
}
function makeDB(m){
let conn;
function database(){
if(!conn)conn=new Promise((resolve,reject)=>{
const request=indexedDB.open('commaScience.adaptive68',1);
request.onupgradeneeded=()=>request.result.createObjectStore('session');
request.onsuccess=()=>resolve(request.result);
request.onerror=()=>reject(request.error);
request.onblocked=()=>reject(Error('請關閉舊分頁'));
});
return conn;
}
return async function update(fn,write=true){
const db=await database();
return new Promise((resolve,reject)=>{
const t=db.transaction('session',write?'readwrite':'readonly'),items=t.objectStore('session');
let result;
t.oncomplete=()=>resolve(result);
t.onabort=()=>reject(t.error||Error('無法儲存'));
const get=items.get('answers');
get.onsuccess=()=>{
try{
const state=get.result===undefined?m.empty():m.check(get.result);
result=fn(state);
if(write)items.put(m.check(state),'answers');
}catch(e){t.abort();reject(e);}
};
});
};
}
function app68(root,m,transact,preview){
'use strict';
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const hints={B01:'先把樣品淨質量與體積分開找出來，再換算每一單位體積的質量。',B07:'先找總垂直作用力，再列出所有實際接觸的面積。',B08:'物體只靠水支撐且靜浮時，浮力和重量相等。有沒有別的力在幫忙？',B10:'並聯的支路共用兩個端點。再找電流進入接點後分到哪幾路。',B15:'先分辨是否能在白屏接到像，再看物距在一倍和兩倍焦距的哪一側。'};
const stateColor=['#8398b2','#ff9794','#ffc184','#8cc8ff','#62e6cd','#ffda82','#c6acff'];
const date=t=>new Date(t+28800000).toISOString().slice(5,10).replace('-','/');
let db,step='start',mode='',q=null,choices=[],event=null,showHint=false,start=0,busy=false,error='';
const badge=s=>'<span class="state68" style="color:'+stateColor[s.state]+'"><i>◆</i> '+m.labels[s.state]+'</span>';
const btn=(cmd,label,cls='')=>'<button type="button" data-cmd="'+cmd+'" class="'+cls+'">'+label+'</button>';
function reason(s){
if(s.hits>=2)return '在不同情境重複出現「'+s.tag+'」，建議優先釐清。';
if(s.tag)return '先確認「'+s.tag+'」，再用新情境驗證。';
return s.tip || (s.seen?'已練習 '+s.forms+' 種題型。':'還沒有作答紀錄。');
}
function context(card){
const [first,head,...rows]=card.ctx.split('\n');
const tr=(line,cell)=>'<tr>'+line.split('　').map(v=>'<'+cell+'>'+esc(v)+'</'+cell+'>').join('')+'</tr>';
return '<p class="context68">'+esc(first)+'</p>'+(head?'<table><thead>'+tr(head,'th')+'</thead><tbody>'+rows.map(r=>tr(r,'td')).join('')+'</tbody></table>':'');
}
function render(){
if(error){root.innerHTML='<div class="pad68" role="alert"><h2>已暫停出題</h2><p>'+esc(error)+'</p></div>';return}
const stats=m.list(db), left=m.fresh(db).length;
const header='<header><span class="cap68">SCIENCE RAILWAY　/　68</span><div class="row68"><h2>迷思診斷室</h2><span>答對 '+db.log.filter(x=>x.ok).length+' / '+db.log.length+'　新題 '+left+'</span></div></header>';
let out='';
if(step==='start'){
const upcoming=m.next(db);
const focus=stats.find(s=>s.kp===upcoming?.kp);
const whyNext=focus?.due && focus.due<=Date.now()?'到了複習日，換個情境再確認。':focus?.tag?'換個情境，再練習一次。':focus?.chain?'這次試試另一種題型。':'依你的作答選新題，也可以自己選站。';
out='<div class="launch68"><div><span class="cap68">'+(upcoming?'下一站　'+upcoming.code:'已看完五站新題')+'</span><h3>'+(upcoming?esc(upcoming.name)+'　'+m.ranks[upcoming.level-1]:'新題已用完')+'</h3><p>'+(upcoming?whyNext:'不會重抽舊題，可在下方查看各站學習紀錄。')+'</p></div>'+(upcoming?btn('auto','智慧出題　→','go68'):'')+'</div>';
out+='<div class="row68 sub68"><h3>五站診斷紀錄</h3><span>理化線 · 5 站</span></div>';
out+='<div class="rail68">'+stats.map(s=>{
const count=m.fresh(db,s.kp).length;
const due=s.due?(count?(s.due<=Date.now()?'今日可再驗證':date(s.due)+' 再驗證'):'需補新題'):'';
return '<section><div class="row68"><div class="name68"><span>'+s.code+'</span> '+esc(s.name)+'</div>'+badge(s)+'</div><div class="row68"><div class="detail68"><p>'+esc(reason(s))+'</p><small>答對 '+s.right+' / '+s.seen+'　剩 '+count+' 題　'+due+'</small></div>'+(count?btn('pick-'+s.code,'練習 →','side68'):'<small>已用完</small>')+'</div></section>';
}).join('')+'</div>';
out+='<details><summary>怎麼判斷學習狀態？</summary><p>第一次答錯先待確認。同一知識點在兩個不同情境選到相同錯因，才提示疑似迷思。連續獨立答對兩種題型後解除提醒。看過提示或少於 1.8 秒的正確答案仍算答對，會再換題確認。</p><p>答錯後依台灣日期安排第 1、3、7、14 天的驗證，只用沒看過的題目驗證。題目用盡即停止。</p></details>';
} else if(step==='end'){
out='<div class="box68"><h3>這個範圍已無新題</h3><p>已看過的題目不會回到題池。</p>'+btn('home','返回診斷室','go68')+'</div>';
} else {
const stat=stats.find(s=>s.kp===q.kp),done=!!event;
out='<article><div class="row68"><span class="chip68">'+q.code+'　'+esc(q.name)+'</span><span>'+m.ranks[q.level-1]+'　'+esc(q.form)+'</span></div>'+context(q)+'<h3>'+esc(q.q)+'</h3>';
out+='<div class="opts68">'+choices.map((val,i)=>{
const correct=val===q.a,wrong=done&&!event.ok&&[q.a,...q.w][event.option]===val;
return '<button type="button" data-cmd="ans-'+i+'" '+(done?'disabled':'')+' class="option68 '+(done&&correct?'ok68':wrong?'bad68':'')+'"><span>'+('ABCD'[i])+'</span><span>'+esc(val)+(done&&correct?'　✓ 正解':wrong?'　你的選擇':'')+'</span></button>';
}).join('')+'</div>';
if(!done){
out+='<div class="row68">'+(showHint?'<p class="tip68">'+esc(hints[q.code])+'</p>':btn('hint','看提示','link68'))+'<small>離開這題後不會再抽到</small></div>';
}else{
out+='<div class="answer68" role="status"><div class="row68"><h3>'+(event.ok?'答對了':stat.hits>=2?'這個觀念值得再看一次':'來看這一步')+'</h3>'+badge(stat)+'</div>';
if(event.tip)out+='<p class="tip68">'+esc(event.tip)+'</p>';
out+='<p>'+esc(q.why)+'</p>';
if(!event.ok)out+='<p>'+esc(reason(stat))+'</p>';
else if(stat.tag && !event.help && !event.fast)out+='<p class="evidence68">已獨立答對，還需要另一種題型來確認「'+esc(stat.tag)+'」。</p>';
out+='<small>作答 '+(event.ms/1000).toFixed(1)+' 秒'+(event.help?' · 使用提示':'')+'　'+(stat.due&&m.fresh(db,q.kp).length?date(stat.due)+' 再驗證':'')+'</small></div>';
const next=m.next(db,mode);
out+='<div class="row68">'+btn('home','看診斷紀錄','side68')+(next?btn('next','下一題　'+esc(next.name)+' · '+m.ranks[next.level-1]+' →','go68'):'<span>已無新題</span>')+'</div>';
}
out+='</article>';
}
root.innerHTML=header+'<div class="pad68">'+out+'<footer>'+(preview?'離線試玩 · 關閉或重整後重新開始':'本機紀錄 · 不影響戰績、票券與星圖掌握數')+'</footer></div>';
}
async function act(cmd){
if(busy)return;
busy=true;
try{
if(cmd==='read'||cmd==='home'){
db=await transact(mem=>mem,false);step='start';mode='';
}else if(cmd==='hint'&&step==='question'&&!event){
showHint=true;
}else if(cmd.startsWith('ans-')&&step==='question'&&!event){
const answer=choices[Number(cmd.slice(4))];
const ms=Math.max(1,Math.round(performance.now()-start));
const result=await transact(mem=>({event:m.mark(mem,q.id,answer,{ms,help:showHint}),mem}));
db=result.mem;event=result.event;if(!event)step='start';
}else if((step==='start'&&(cmd==='auto'||cmd.startsWith('pick-')))||(event&&cmd==='next')){
if(cmd==='auto')mode='';else if(cmd.startsWith('pick-'))mode=cmd.slice(5);
const result=await transact(mem=>{const item=m.next(mem,mode);if(item&&!m.reserve(mem,item.id))throw Error('請重新讀取作答紀錄。');return {id:item?.id,mem}});
db=result.mem;q=m.byID.get(result.id);event=null;showHint=false;
step=q?'question':'end';choices=q?m.options(q):[];start=performance.now();
}
render();
if(cmd!=='read'&&cmd!=='hint'){
 const focus=root.querySelector(event?'.answer68':step==='question'?'article':'.launch68, .box68');
 if(focus){focus.tabIndex=-1;focus.focus({preventScroll:true});focus.scrollIntoView({block:event?'nearest':'start'});}
}
}catch(_){error='無法確認出題紀錄，為了避免重複出題，請先確認瀏覽器允許本機儲存，再重新開啟。';render()}
finally{busy=false}
}
root.addEventListener('click',e=>{
const b=e.target.closest('button[data-cmd]');if(!b||b.disabled||!root.contains(b))return;
act(b.dataset.cmd);
});
return {start:()=>act('read'),act,refresh:()=>step==='start'?act('read'):null};
}
(function(){
  'use strict';
  const ref=new URLSearchParams(location.search).get('from');
  const back=document.getElementById('back68');
  const route={stars:'知識星圖',daily:'每日特訓',index:'首頁',battle:'科學路網'};
  if(Object.hasOwn(route,ref)){
    const params=new URLSearchParams(location.search),q=new URLSearchParams();
    if(ref!=='index')for(const key of ['station','line','kp']){
      const val=params.get(key);
      if(val && /^[a-zA-Z0-9_-]{1,64}$/.test(val))q.set(key,val);
    }
    if(ref==='daily'&&params.get('via')==='stars')q.set('from','stars');
    back.href=(ref==='battle'?'metro':ref)+'.html'+(q.toString()?'?'+q:'');back.textContent='← 回'+route[ref];
  }
  const m=make68(cards), store68=makeDB(m), app=app68(document.getElementById('rail68'),m,store68,false);
  app.start();
  addEventListener('pageshow',e=>{if(e.persisted)app.start()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)app.refresh()});
})();
})();
