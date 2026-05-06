import { useEffect } from "react";

export default function WalkScoreWidget({ property }) {
  useEffect(() => {
    if (property?.location?.address?.streetAddress) {
      // Set global variables required by Walk Score
      window.ws_wsid = "gdd355a4923554365a127ebcae0310005";
      window.ws_address = property.location.address.streetAddress;
      window.ws_format = "tall";
      window.ws_width = "400";
      window.ws_height = "500";

      // Create and append script
      const script = document.createElement("script");
      script.src = "https://www.walkscore.com/tile/show-walkscore-tile.php";
      script.type = "text/javascript";
      document.body.appendChild(script);

      return () => {
        // Cleanup: remove script when component unmounts
        try {
          document.body.removeChild(script);
        } catch (error) {
          // Script might already be removed
          console.log('Script already removed');
        }
      };
    }
  }, [property]);

  if (!property?.location?.address?.streetAddress) {
    return (
      <div style={{ textAlign: 'center', padding: '20px' }}>
        Address information not available for Walk Score.
      </div>
    );
  }

  return (
    <div>
      <style>
        {`
          #ws-walkscore-tile {
            position: relative;
            text-align: left;
          }
          #ws-walkscore-tile * {
            float: none;
          }
        `}
      </style>
      <div id="ws-walkscore-tile"></div>
    </div>
  );
} 