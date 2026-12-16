package dev.webchat;

import io.papermc.paper.event.player.AsyncChatEvent;
import net.kyori.adventure.text.serializer.plain.PlainTextComponentSerializer;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.plugin.java.JavaPlugin;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;

public class WebChatPlugin extends JavaPlugin implements Listener {

    private final BlockingQueue<String> queue = new LinkedBlockingQueue<>(1000);
    private HttpClient client;
    private Thread sender;
    private volatile boolean running;
    private String url, apiKey, serverName;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        url = getConfig().getString("url", "");
        apiKey = getConfig().getString("api-key", "");
        serverName = getConfig().getString("server-name", "Server");
        if (url.isBlank() || apiKey.equals("CHANGE_ME")) {
            getLogger().warning("Set 'url' and 'api-key' in plugins/WebChat/config.yml, then restart.");
        }
        client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
        running = true;
        sender = new Thread(this::senderLoop, "WebChat-Sender");
        sender.setDaemon(true);
        sender.start();
        getServer().getPluginManager().registerEvents(this, this);
    }

    @Override
    public void onDisable() {
        running = false;
        if (sender != null) sender.interrupt();
    }

    // Only real player chat. Commands (/msg etc.) never fire this event.
    @EventHandler(priority = EventPriority.MONITOR, ignoreCancelled = true)
    public void onChat(AsyncChatEvent e) {
        String text = PlainTextComponentSerializer.plainText().serialize(e.message());
        if (text.isBlank()) return;
        String json = "{\"name\":" + q(e.getPlayer().getName())
                + ",\"uuid\":" + q(e.getPlayer().getUniqueId().toString())
                + ",\"message\":" + q(text)
                + ",\"server\":" + q(serverName)
                + ",\"ts\":" + System.currentTimeMillis() + "}";
        if (!queue.offer(json)) getLogger().warning("Queue full, dropping a chat message.");
    }

    private void senderLoop() {
        while (running) {
            String body;
            try { body = queue.take(); } catch (InterruptedException ex) { return; }
            int attempt = 0;
            while (running) {
                try {
                    HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                            .timeout(Duration.ofSeconds(8))
                            .header("Content-Type", "application/json")
                            .header("X-API-Key", apiKey)
                            .POST(HttpRequest.BodyPublishers.ofString(body))
                            .build();
                    int code = client.send(req, HttpResponse.BodyHandlers.discarding()).statusCode();
                    if (code < 300) break;
                    if (code >= 400 && code < 500 && code != 429) {
                        getLogger().warning("Website rejected message (HTTP " + code + "). Check url/api-key.");
                        break;
                    }
                } catch (InterruptedException ex) {
                    return;
                } catch (Exception ex) {
                    // network error: retry below
                }
                attempt++;
                try { Thread.sleep(Math.min(30000L, 1000L * (1L << Math.min(attempt, 5)))); }
                catch (InterruptedException ex) { return; }
            }
        }
    }

    private static String q(String s) {
        StringBuilder sb = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"' -> sb.append("\\\"");
                case '\\' -> sb.append("\\\\");
                case '\n' -> sb.append("\\n");
                case '\r' -> sb.append("\\r");
                case '\t' -> sb.append("\\t");
                default -> { if (c < 0x20) sb.append(String.format("\\u%04x", (int) c)); else sb.append(c); }
            }
        }
        return sb.append('"').toString();
    }
}
