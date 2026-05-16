import { useGameStore } from './store/useGameStore';
import Workspace from './components/Workspace';
import './App.css';

function App() {
  // Menarik variabel 'logs' dari Zustand Store
  const logs = useGameStore((state) => state.logs);
  const activeTool = useGameStore((state) => state.activeTool);
  const setActiveTool = useGameStore((state) => state.setActiveTool);

  return (
    <div className="game-container">
      {/* ZONA A: Header */}
      <header className="header-panel">
        <img src="/panel_header.png" alt="Header Petualangan Sinyal" />
      </header>

      <div className="main-content">
        {/* ZONA B: Toolbox */}
        <aside className="toolbox-panel" style={{ position: 'relative' }}>
          <img
            src="/panel_tools.png"
            alt="Toolbox Background"
            className="toolbox-bg"
          />

          {/* PERBAIKAN ARSITEKTUR: CSS Grid 2 Kolom & Injeksi Pembunuh Scrollbar */}
          <style>
            {`
              .no-scrollbar::-webkit-scrollbar { display: none; }
              .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
            `}
          </style>

          <div
            className="no-scrollbar"
            style={{
              position: 'absolute',
              top: '55px' /* Ditarik sedikit ke bawah agar menjauhi bingkai atas */,
              left: '20px' /* Digeser ke dalam dari bingkai kiri */,
              right: '20px' /* Digeser ke dalam dari bingkai kanan */,
              bottom:
                '45px' /* DITARIK JAUH KE ATAS agar tidak menabrak bingkai bawah oranye */,
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gridAutoRows:
                'max-content' /* Memaksa tinggi baris sepadat mungkin */,
              rowGap: '10px' /* Gap diperkecil agar lebih padat */,
              columnGap: '10px',
              justifyItems: 'center',
              overflowY: 'auto',
            }}
          >
            {/* Alat PC */}
            <div
              draggable
              onDragStart={(e) => e.dataTransfer.setData('deviceType', 'pc')}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'grab',
              }}
            >
              <img
                src="/pc_off.png"
                alt="PC"
                style={{
                  width: '55px',
                  height: '55px',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                }}
              />
              <span
                style={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  marginTop: '4px',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                }}
              >
                PC
              </span>
            </div>

            {/* Alat Switch */}
            <div
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData('deviceType', 'switch')
              }
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'grab',
              }}
            >
              <img
                src="/switch_off.png"
                alt="Switch"
                style={{
                  width: '55px',
                  height: '55px',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                }}
              />
              <span
                style={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  marginTop: '4px',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                }}
              >
                SWITCH
              </span>
            </div>

            {/* Alat Router */}
            <div
              draggable
              onDragStart={(e) =>
                e.dataTransfer.setData('deviceType', 'router')
              }
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'grab',
              }}
            >
              <img
                src="/router_off.png"
                alt="Router"
                style={{
                  width: '55px',
                  height: '55px',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                }}
              />
              <span
                style={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  marginTop: '4px',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                }}
              >
                ROUTER
              </span>
            </div>

            {/* Elemen Kosong Pengisi Ruang  */}
            <div style={{ visibility: 'hidden' }}></div>

            {/* GARIS PEMBATAS */}
            <div
              style={{
                gridColumn: 'span 2',
                width: '90%',
                height: '2px',
                backgroundColor: 'rgba(255,255,255,0.3)',
                margin: '2px 0',
              }}
            ></div>

            {/* Alat Kabel Straight */}
            <div
              onClick={() =>
                setActiveTool(
                  activeTool === 'straight' ? 'pointer' : 'straight'
                )
              }
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                backgroundColor:
                  activeTool === 'straight'
                    ? 'rgba(255, 255, 255, 0.3)'
                    : 'transparent',
                padding: '5px',
                borderRadius: '8px',
                border:
                  activeTool === 'straight'
                    ? '2px solid #a3e635'
                    : '2px solid transparent',
                transition: 'all 0.2s',
              }}
            >
              <img
                src="/kabel_straight.png"
                alt="Straight"
                style={{
                  width: '55px',
                  height: '55px',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                }}
              />
              <span
                style={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  marginTop: '4px',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                }}
              >
                STRAIGHT
              </span>
            </div>

            {/* Alat Kabel Cross */}
            <div
              onClick={() =>
                setActiveTool(activeTool === 'cross' ? 'pointer' : 'cross')
              }
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                cursor: 'pointer',
                backgroundColor:
                  activeTool === 'cross'
                    ? 'rgba(255, 255, 255, 0.3)'
                    : 'transparent',
                padding: '5px',
                borderRadius: '8px',
                border:
                  activeTool === 'cross'
                    ? '2px solid #a3e635'
                    : '2px solid transparent',
                transition: 'all 0.2s',
              }}
            >
              <img
                src="/kabel_cross.png"
                alt="Cross"
                style={{
                  width: '55px',
                  height: '55px',
                  objectFit: 'contain',
                  pointerEvents: 'none',
                }}
              />
              <span
                style={{
                  color: 'white',
                  fontWeight: 'bold',
                  fontSize: '13px',
                  marginTop: '4px',
                  textShadow: '1px 1px 2px rgba(0,0,0,0.8)',
                }}
              >
                CROSS
              </span>
            </div>
          </div>
        </aside>

        <main className="workspace-area">
          <Workspace />
        </main>
      </div>

      {/* ZONA D: Console */}
      <footer className="console-panel">
        {/* Sesuaikan nama file dengan gambar kotak terminal bawah Anda */}
        <img
          src="/panel_konsole.png"
          alt="Console Background"
          className="console-bg"
        />

        <div className="console-text-container">
          {logs.map((log) => (
            <p key={log.id} className={`log-text ${log.type}`}>
              {log.message}
            </p>
          ))}
        </div>
      </footer>
    </div>
  );
}

export default App;
