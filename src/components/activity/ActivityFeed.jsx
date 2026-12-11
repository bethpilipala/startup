import { useEffect, useState } from "react";
import strings from "../../strings/en.js";
import { connectWebSocket, sendMessage, disconnectWebSocket } from "../../services/websocket.js";

export default function ActivityFeed() {
  const [activities, setActivities] = useState([]);
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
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
        ].slice(0, 10));
      }
    };

    const handleConnect = () => {
      console.log('Connected to WebSocket');
      setIsConnected(true);
    };

    const handleDisconnect = () => {
      console.log('Disconnected from WebSocket');
      setIsConnected(false);
    };

    // Connect to WebSocket
    connectWebSocket(handleWebSocketMessage, handleConnect, handleDisconnect);

    return () => {
      disconnectWebSocket();
    };
  }, []);

  return (
    <section className="activity-feed" aria-labelledby="activity-feed-heading">
      <h2 id="activity-feed-heading">{strings.home.activityFeedHeading}</h2>
      <p>Real-time updates from other users</p>
      {isConnected}
      <ul aria-live="polite" aria-relevant="additions">
        {activities.length === 0 ? (
          <li>No activity yet. Be the first to do something!</li>
        ) : (
          activities.map((activity) => (
            <li key={activity.id}>{activity.message}</li>
          ))
        )}
      </ul>
    </section>
  );
}
