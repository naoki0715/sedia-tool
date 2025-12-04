import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Users, 
  Clock, 
  ChevronRight, 
  MessageCircle, 
  ArrowLeft,
  CheckCircle2,
  AlertTriangle,
  Send,
  RefreshCw
} from 'lucide-react';

// --- Type Definitions ---

type ScenarioId = 'profit' | 'hiring' | 'dx';

interface Choice {
  label: string;
  nextStep: number | 'result_success' | 'result_fail';
}

interface Step {
  id: number;
  script: string;
  choices: Choice[];
}

interface Scenario {
  id: ScenarioId;
  title: string;
  icon: React.ReactNode;
  complaint: string;
  color: string;
  steps: Record<number, Step>;
  result: {
    risk: string;
    benefit: string;
    cta: string;
  };
}

// --- Data: Scenarios & Scripts ---

const scenarios: Record<ScenarioId, Scenario> = {
  profit: {
    id: 'profit',
    title: '利益・単価',
    icon: <TrendingUp size={28} />,
    complaint: '「また材料上がったの？ 見積もり出し直しだよ…」',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-500',
    steps: {
      1: {
        id: 1,
        script: '「材料費、また上がっちゃいましたね…。ぶっちゃけ、元請けさんって今の状況で単価交渉応じてくれます？」',
        choices: [
          { label: '応じてくれる（良好）', nextStep: 'result_fail' }, // 課題感薄い
          { label: '全然ダメ・言い出せない', nextStep: 2 },
        ],
      },
      2: {
        id: 2,
        script: '「キツイですよね。実は他の設備屋さんの社長が言ってたんですけど、元請け仕事だけだとジリ貧だから、『直接のお客さん（エンドユーザー）』を増やして利益確保してるらしいですよ。」',
        choices: [
          { label: 'へぇ、そうなんだ', nextStep: 3 },
          { label: 'ウチには無理だよ', nextStep: 3 },
        ],
      },
      3: {
        id: 3,
        script: '「無理じゃないですよ。今はチラシじゃなくて、『地域名＋水漏れ修理』とかでスマホ検索して来る時代なんで。そういう『直請け』の入り口、持っておきませんか？」',
        choices: [
          { label: '興味ある・詳しく聞きたい', nextStep: 'result_success' },
          { label: 'やり方がわからん', nextStep: 'result_success' },
        ],
      },
    },
    result: {
      risk: 'このままだと、資材高騰のあおりを全て被り、利益率が低下し続ける危険度「高」です。',
      benefit: '今、元請けに依存しない集客柱を作れば、価格決定権を自社に取り戻せます。',
      cta: '「Web集客・直請け化」の専門家を紹介する',
    },
  },
  hiring: {
    id: 'hiring',
    title: '人・採用',
    icon: <Users size={28} />,
    complaint: '「最近の若いやつは根性ねえな。すぐ辞めるんだよ…」',
    color: 'bg-blue-100 text-blue-700 border-blue-500',
    steps: {
      1: {
        id: 1,
        script: '「社長、次の現場、若い衆足ります？ 最近どこの現場行っても人手不足で工程遅れてるんですよね。」',
        choices: [
          { label: '足りてるよ（順調）', nextStep: 'result_fail' },
          { label: 'ウチもギリギリだよ', nextStep: 2 },
        ],
      },
      2: {
        id: 2,
        script: '「ハローワーク出しても来ないですよね？ 実は今、若い子ってInstagramとかTikTokで会社の雰囲気見てから応募するか決めるらしいですよ。」',
        choices: [
          { label: 'そうなの？知らなかった', nextStep: 3 },
          { label: 'SNSなんてやってないよ', nextStep: 3 },
        ],
      },
      3: {
        id: 3,
        script: '「だから、給料の額面より『会社のカッコよさ』を見せるのが一番の採用対策なんです。ウチ経由なら、そういう『若者に刺さる採用サイト』のプロを紹介できますけど、話聞いてみます？」',
        choices: [
          { label: '一度聞いてみたい', nextStep: 'result_success' },
          { label: '他と何が違うの？', nextStep: 'result_success' },
        ],
      },
    },
    result: {
      risk: 'このままだと、5年後に職人さんが引退した瞬間、現場が回らなくなる危険度「高」です。',
      benefit: '今、スマホ対応した採用ページを持てば、ライバルがやってない分、エリアの若手を総取りできるチャンスです。',
      cta: '「採用ブランディング」の専門家を紹介する',
    },
  },
  dx: {
    id: 'dx',
    title: '時間・事務',
    icon: <Clock size={28} />,
    complaint: '「今日も残業確定だよ。事務員辞めちゃってさ…」',
    color: 'bg-orange-100 text-orange-700 border-orange-500',
    steps: {
      1: {
        id: 1,
        script: '「社長が現場出て、夜に見積もり・請求書作成ですか？ それ一番大変なパターンじゃないですか…。」',
        choices: [
          { label: 'そうなんだよ、寝れねえよ', nextStep: 2 },
          { label: '慣れてるから平気だよ', nextStep: 'result_fail' },
        ],
      },
      2: {
        id: 2,
        script: '「ですよね。実は最近、LINEで日報送るだけで、AIが勝手に書類作ってくれるような道具があるらしいですよ。事務員さん雇うより安いみたいです。」',
        choices: [
          { label: 'そんなのあるの？', nextStep: 3 },
          { label: 'パソコン苦手だからなぁ', nextStep: 3 },
        ],
      },
      3: {
        id: 3,
        script: '「スマホだけで完結するやつです。社長のその『事務作業の時間』、営業や現場管理に使いたくないですか？ 効率化のシミュレーションだけでも見てみませんか？」',
        choices: [
          { label: '見るだけなら', nextStep: 'result_success' },
          { label: '本当に簡単なら...', nextStep: 'result_success' },
        ],
      },
    },
    result: {
      risk: '事務作業による社長の拘束時間が、会社の売上拡大を阻害しているボトルネックになっています。',
      benefit: '事務工数をデジタル化で削減できれば、社長は「経営」に集中でき、利益率改善に直結します。',
      cta: '「建設DX・業務効率化」の専門家を紹介する',
    },
  },
};

// --- Components ---

const Header = () => (
  <header className="bg-white border-b border-slate-200 sticky top-0 z-10 safe-top">
    <div className="max-w-md mx-auto px-4 h-14 flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className="bg-blue-700 text-white p-1 rounded font-bold text-xs">WP</div>
        <h1 className="font-bold text-slate-800 text-lg">現場の参謀</h1>
      </div>
      <div className="text-xs text-slate-400 font-medium">Ver 1.0</div>
    </div>
  </header>
);

const ConversationCard = ({ 
  scenario, 
  onClick 
}: { 
  scenario: Scenario; 
  onClick: () => void 
}) => (
  <div 
    onClick={onClick}
    className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden cursor-pointer hover:shadow-md transition-all active:scale-[0.98] mb-4"
  >
    <div className={`px-4 py-2 text-xs font-bold flex items-center gap-2 ${scenario.color}`}>
      {scenario.icon}
      <span>{scenario.title}モード</span>
    </div>
    <div className="p-5">
      <div className="text-xs text-slate-400 font-bold mb-1">お客さんの言葉</div>
      <div className="text-lg font-bold text-slate-800 leading-snug">
        {scenario.complaint}
      </div>
      <div className="mt-3 flex justify-end">
        <span className="text-sm text-blue-600 font-bold flex items-center gap-1">
          会話を始める <ChevronRight size={16} />
        </span>
      </div>
    </div>
  </div>
);

const ScriptViewer = ({ 
  text, 
  stepNumber 
}: { 
  text: string; 
  stepNumber: number 
}) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6 relative mt-4">
    <div className="absolute -top-3 left-4 bg-blue-600 text-white px-4 py-1 text-sm font-bold rounded-full shadow-sm flex items-center gap-2">
      <MessageCircle size={14} />
      営業マンのセリフ (Step {stepNumber})
    </div>
    <p className="text-xl md:text-2xl font-medium text-slate-800 leading-relaxed pt-2">
      {text}
    </p>
  </div>
);

// --- Main Application ---

export default function GenbaNoSanbo() {
  const [currentScreen, setCurrentScreen] = useState<'dashboard' | 'flow' | 'result'>('dashboard');
  const [selectedScenarioId, setSelectedScenarioId] = useState<ScenarioId | null>(null);
  const [currentStepId, setCurrentStepId] = useState<number>(1);
  const [resultType, setResultType] = useState<'success' | 'fail' | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isSent, setIsSent] = useState(false);

  // Scroll to top on screen change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [currentScreen, currentStepId]);

  const handleScenarioSelect = (id: ScenarioId) => {
    setSelectedScenarioId(id);
    setCurrentStepId(1);
    setCurrentScreen('flow');
    setIsSent(false);
  };

  const handleChoice = (nextStep: number | 'result_success' | 'result_fail') => {
    if (typeof nextStep === 'number') {
      setCurrentStepId(nextStep);
    } else {
      setResultType(nextStep === 'result_success' ? 'success' : 'fail');
      setCurrentScreen('result');
    }
  };

  const handleBackToDashboard = () => {
    setCurrentScreen('dashboard');
    setSelectedScenarioId(null);
    setCurrentStepId(1);
  };

  const handleTossUp = () => {
    setIsSending(true);
    // Simulate API call
    setTimeout(() => {
      setIsSending(false);
      setIsSent(true);
    }, 1500);
  };

  // --- Screens ---

  const renderDashboard = () => (
    <div className="p-4 max-w-md mx-auto pb-20">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-800">会話の入り口を選択</h2>
        <p className="text-slate-500 text-sm">今、目の前の社長が困っていることは？</p>
      </div>
      
      {Object.values(scenarios).map((scenario) => (
        <ConversationCard 
          key={scenario.id} 
          scenario={scenario} 
          onClick={() => handleScenarioSelect(scenario.id)} 
        />
      ))}

      <div className="mt-8 p-4 bg-slate-100 rounded-lg text-xs text-slate-500">
        <p className="font-bold mb-1">💡 使い方ヒント</p>
        <p>これは「営業ツール」ではなく、会話に詰まった時の「話題提供ツール」です。スマホを見ながら「そういえばこんな話があるんですけど…」と自然に切り出してください。</p>
      </div>
    </div>
  );

  const renderFlow = () => {
    if (!selectedScenarioId) return null;
    const scenario = scenarios[selectedScenarioId];
    const step = scenario.steps[currentStepId];

    return (
      <div className="flex flex-col h-screen max-w-md mx-auto bg-slate-50">
        <div className="p-4 flex items-center gap-2 border-b border-slate-200 bg-white">
          <button onClick={handleBackToDashboard} className="p-2 -ml-2 text-slate-500 hover:bg-slate-100 rounded-full">
            <ArrowLeft size={24} />
          </button>
          <span className={`px-2 py-0.5 rounded text-xs font-bold ${scenario.color}`}>
            {scenario.title}モード中
          </span>
        </div>

        <div className="flex-1 overflow-y-auto p-4 pb-32">
          <ScriptViewer text={step.script} stepNumber={currentStepId} />

          <div className="mt-8">
            <p className="text-xs font-bold text-slate-400 mb-3 ml-1 text-center">
              お客さんの反応は？
            </p>
            <div className="space-y-3">
              {step.choices.map((choice, index) => (
                <button
                  key={index}
                  onClick={() => handleChoice(choice.nextStep)}
                  className="w-full p-4 bg-white border-2 border-blue-100 rounded-xl text-blue-900 font-bold shadow-sm hover:bg-blue-50 hover:border-blue-300 active:bg-blue-100 transition-colors text-left flex justify-between items-center group"
                >
                  <span>{choice.label}</span>
                  <ChevronRight size={20} className="text-blue-300 group-hover:text-blue-500" />
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderResult = () => {
    if (!selectedScenarioId) return null;
    const scenario = scenarios[selectedScenarioId];

    if (resultType === 'fail') {
      return (
        <div className="p-6 max-w-md mx-auto flex flex-col items-center justify-center min-h-[80vh] text-center">
          <div className="bg-slate-200 p-4 rounded-full mb-4">
            <CheckCircle2 size={48} className="text-slate-500" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">現状維持でOKです</h3>
          <p className="text-slate-600 mb-8">
            現在、お客様は特に強い課題を感じていません。無理に提案せず、良好な関係維持に努めましょう。
          </p>
          <button 
            onClick={handleBackToDashboard}
            className="w-full py-3 bg-slate-800 text-white font-bold rounded-lg shadow-lg"
          >
            トップに戻る
          </button>
        </div>
      );
    }

    // Success Result
    return (
      <div className="p-4 max-w-md mx-auto pb-24">
         <div className="mb-4 flex items-center gap-2">
          <button onClick={handleBackToDashboard} className="p-2 -ml-2 text-slate-500">
            <ArrowLeft size={24} />
          </button>
          <span className="font-bold text-slate-700">診断結果</span>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-slate-200 overflow-hidden mb-6">
          <div className="bg-blue-600 text-white p-4 text-center">
            <h3 className="font-bold text-lg">社長の会社の「伸びしろ」</h3>
          </div>
          
          <div className="p-6">
            <div className="mb-6">
              <div className="flex items-center gap-2 text-red-500 font-bold mb-2">
                <AlertTriangle size={20} />
                <span>放置した場合のリスク</span>
              </div>
              <p className="text-slate-700 font-medium leading-relaxed bg-red-50 p-3 rounded-lg border border-red-100">
                {scenario.result.risk}
              </p>
            </div>

            <div className="mb-2">
               <div className="flex items-center gap-2 text-emerald-600 font-bold mb-2">
                <TrendingUp size={20} />
                <span>今取り組むメリット</span>
              </div>
              <p className="text-slate-700 font-medium leading-relaxed bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                {scenario.result.benefit}
              </p>
            </div>
          </div>
        </div>

        <div className="sticky bottom-4">
          {!isSent ? (
            <button
              onClick={handleTossUp}
              disabled={isSending}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl shadow-xl flex items-center justify-center gap-3 transition-transform active:scale-[0.98]"
            >
              {isSending ? (
                <>
                  <RefreshCw className="animate-spin" /> 送信中...
                </>
              ) : (
                <>
                  <Send size={20} />
                  <span>{scenario.result.cta}</span>
                  <span className="text-xs bg-blue-800 px-2 py-0.5 rounded text-blue-100 font-normal">
                    トスアップ
                  </span>
                </>
              )}
            </button>
          ) : (
            <div className="bg-emerald-600 text-white p-4 rounded-xl shadow-lg text-center animate-in fade-in zoom-in duration-300">
              <div className="flex justify-center mb-2">
                <CheckCircle2 size={32} />
              </div>
              <h3 className="font-bold text-lg mb-1">送信完了！</h3>
              <p className="text-sm opacity-90 mb-4">
                専門家チームに共有しました。<br/>
                後ほど担当者から連絡が入ります。
              </p>
              <button 
                onClick={handleBackToDashboard}
                className="bg-white text-emerald-700 text-sm font-bold px-6 py-2 rounded-full"
              >
                トップへ戻る
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      {currentScreen === 'dashboard' && <Header />}
      
      <main>
        {currentScreen === 'dashboard' && renderDashboard()}
        {currentScreen === 'flow' && renderFlow()}
        {currentScreen === 'result' && renderResult()}
      </main>
    </div>
  );
}