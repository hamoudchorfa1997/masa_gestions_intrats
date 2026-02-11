import React from "react";

// On définit la couleur par défaut directement dans les props
export default function Loader({ color = "#335D03" }: { color?: string }) {
  return (
    <div className="flex items-center justify-center w-full h-full min-h-[100px]">
      {/* Le conteneur div ci-dessous sert à compenser le décalage du box-shadow 
        pour que l'effet visuel soit parfaitement au milieu.
      */}
      <div className="relative -top-[2.5em]">
        <span className="loader" style={{ color }}></span>
      </div>

      <style jsx>{`
        .loader,
        .loader:before,
        .loader:after {
          border-radius: 50%;
          width: 2.5em;
          height: 2.5em;
          animation-fill-mode: both;
          animation: bblFadInOut 1.8s infinite ease-in-out;
        }
        .loader {
          font-size: 7px;
          position: relative;
          text-indent: -9999em;
          transform: translateZ(0);
          animation-delay: -0.16s;
        }
        .loader:before,
        .loader:after {
          content: "";
          position: absolute;
          top: 0;
        }
        .loader:before {
          left: -3.5em;
          animation-delay: -0.32s;
        }
        .loader:after {
          left: 3.5em;
        }

        @keyframes bblFadInOut {
          0%,
          80%,
          100% {
            box-shadow: 0 2.5em 0 -1.3em;
          }
          40% {
            box-shadow: 0 2.5em 0 0;
          }
        }
      `}</style>
    </div>
  );
}
