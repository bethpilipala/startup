import { useEffect, useState } from "react";
import strings from "../../strings/en.js";
import { connectWebSocket, sendMessage, disconnectWebSocket } from "../../services/websocket.js";

const simulatedActivities = [
  strings.home.mockActivities.savedPasta,
  strings.home.mockActivities.addedProduce,
  strings.home.mockActivities.foundMatch,
  strings.home.mockActivities.savedEggs,
];

const activityIntervalMs = 10000;
const maxVisibleActivities = 4;

export default function ActivityFeed() {
  const [activities, setActivities] = useState([
    { id: "activity-initial", message: simulatedActivities[0] },
  ]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    let activityIndex = 1;
    let activityId = 0;

    // Handle incoming WebSocket messages
    const handleWebSocketMessage = (data) => {
      if (data.type === 'message' && data.data?.message) {
        const activity = {
          id: `activity-ws-${activityId++}`,
          message: data.data.message,
        };
        setActivities((currentActivities) => [
          activity,
          ...currentActivities,
        ].slice(0, maxVisibleActivities));
      }
    };

    const handleConnect = () => {
      console.log('Connected to WebSocket');
      setIsConnected(true);
      // Send initial message to server
      sendMessage({ type: 'userConnected', message: 'User joined the activity feed' });
    };

    const handleDisconnect = () => {
      console.log('Disconnected from WebSocket');
      setIsConnected(false);
    };

    // Connect to WebSocket
    connectWebSocket(handleWebSocketMessage, handleConnect, handleDisconnect);

    // Fallback to simulated activities if WebSocket is not available
    const intervalId = window.setInterval(() => {
      const activity = {
        id: `activity-${activityId++}`,
        message: simulatedActivities[activityIndex],
      };
      activityIndex = (activityIndex + 1) % simulatedActivities.length;
      setActivities((currentActivities) => [
        activity,
        ...currentActivities,
      ].slice(0, maxVisibleActivities));
    }, activityIntervalMs);

    return () => {
      window.clearInterval(intervalId);
      disconnectWebSocket();
    };
  }, []);

  return (
    <section className="activity-feed" aria-labelledby="activity-feed-heading">
      <h2 id="activity-feed-heading">{strings.home.activityFeedHeading}</h2>
      <p>{strings.home.activityFeedNotice}</p>
      {isConnected && <p className="connection-status">🟢 Live updates enabled</p>}
      <ul aria-live="polite" aria-relevant="additions">
        {activities.map((activity) => (
          <li key={activity.id}>{activity.message}</li>
        ))}
      </ul>
    </section>
  );
}
