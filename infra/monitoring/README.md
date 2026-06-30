# DevAtlas Monitoring Setup

This directory contains monitoring configurations for DevAtlas platform deployment.

## Components

### Prometheus
- **File**: `prometheus.yml`
- **Purpose**: Scrape metrics from DevAtlas API, Web, PostgreSQL, and system
- **Setup**: Copy to `/etc/prometheus/prometheus.yml` or your Prometheus config directory

### Alert Rules
- **File**: `alert_rules.yml`
- **Purpose**: Define alerting rules for DevAtlas platform
- **Setup**: Copy to `/etc/prometheus/alert_rules.yml` and add to `rule_files` in prometheus.yml

### Grafana Dashboard
- **File**: `grafana-dashboard.json`
- **Purpose**: Pre-configured Grafana dashboard for DevAtlas monitoring
- **Setup**: Import in Grafana UI (Create → Import → Upload JSON file)

## Quick Setup

### 1. Install Prometheus and Grafana

```bash
# Ubuntu/Debian
sudo apt-get update
sudo apt-get install prometheus grafana

# Start services
sudo systemctl start prometheus
sudo systemctl start grafana-server
sudo systemctl enable prometheus
sudo systemctl enable grafana-server
```

### 2. Configure Prometheus

```bash
# Copy configuration files
sudo cp prometheus.yml /etc/prometheus/
sudo cp alert_rules.yml /etc/prometheus/

# Restart Prometheus
sudo systemctl restart prometheus
```

### 3. Install Node Exporter (System Metrics)

```bash
# Download and install node_exporter
wget https://github.com/prometheus/node_exporter/releases/download/v1.6.0/node_exporter-1.6.0.linux-amd64.tar.gz
tar xvfz node_exporter-1.6.0.linux-amd64.tar.gz
sudo mv node_exporter-1.6.0.linux-amd64/node_exporter /usr/local/bin/

# Create systemd service
sudo tee /etc/systemd/system/node_exporter.service > /dev/null <<EOF
[Unit]
Description=Node Exporter
After=network.target

[Service]
User=prometheus
ExecStart=/usr/local/bin/node_exporter

[Install]
WantedBy=multi-user.target
EOF

# Start node_exporter
sudo systemctl start node_exporter
sudo systemctl enable node_exporter
```

### 4. Install PostgreSQL Exporter

```bash
# Download and install postgres_exporter
wget https://github.com/prometheus-community/postgres_exporter/releases/download/v0.12.0/postgres_exporter-0.12.0.linux-amd64.tar.gz
tar xvfz postgres_exporter-0.12.0.linux-amd64.tar.gz
sudo mv postgres_exporter-0.12.0.linux-amd64/postgres_exporter /usr/local/bin/

# Create systemd service
sudo tee /etc/systemd/system/postgres_exporter.service > /dev/null <<EOF
[Unit]
Description=PostgreSQL Exporter
After=network.target postgresql.service

[Service]
User=prometheus
Environment="DATA_SOURCE_NAME=postgresql://devatlas:password@localhost:5432/devatlas?sslmode=disable"
ExecStart=/usr/local/bin/postgres_exporter

[Install]
WantedBy=multi-user.target
EOF

# Start postgres_exporter
sudo systemctl start postgres_exporter
sudo systemctl enable postgres_exporter
```

### 5. Configure Grafana

1. Access Grafana at `http://localhost:3000` (default credentials: admin/admin)
2. Add Prometheus data source:
   - Configuration → Data Sources → Add data source
   - Select Prometheus
   - URL: `http://localhost:9090`
   - Save & Test
3. Import dashboard:
   - Create → Import
   - Upload `grafana-dashboard.json`
   - Select Prometheus data source
   - Import

## Monitoring Endpoints

### DevAtlas API Metrics
- **Endpoint**: `http://localhost:3001/api/v1/health/metrics`
- **Metrics Available**:
  - `http_requests_total` - Total HTTP requests
  - `http_request_duration_seconds` - Request latency histogram
  - `rate_limit_hits_total` - Rate limiting counter
  - `search_requests_total` - Search request counter
  - `db_queries_total` - Database query counter
  - `db_query_duration_seconds` - Database query latency

### Health Endpoints
- **Live**: `http://localhost:3001/api/v1/health/live`
- **Ready**: `http://localhost:3001/api/v1/health/ready`
- **Full**: `http://localhost:3001/api/v1/health`

## Alert Configuration

The alert rules include:

### Critical Alerts
- API down
- Web down
- Database down

### Warning Alerts
- High API error rate (> 10%)
- High API latency (> 1s)
- Database connection pool exhaustion
- High CPU usage (> 80%)
- High memory usage (> 80%)
- Low disk space (< 20%)

### Info Alerts
- High rate limiting activity

## Access URLs

- **Prometheus**: `http://localhost:9090`
- **Grafana**: `http://localhost:3000`
- **API Metrics**: `http://localhost:3001/api/v1/health/metrics`

## Customization

### Adjust Scrape Intervals
Edit `prometheus.yml` to change scrape intervals:
```yaml
scrape_interval: 15s  # Default
```

### Add Custom Alerts
Edit `alert_rules.yml` to add custom alerting rules.

### Modify Dashboard
Import the JSON to Grafana, modify as needed, then export for future use.

## Production Considerations

1. **Security**: Use authentication for Prometheus and Grafana
2. **Persistence**: Configure data retention in Prometheus
3. **High Availability**: Consider using Prometheus High Availability setup
4. **Alertmanager**: Configure Alertmanager for alert routing
5. **Backup**: Regularly backup Grafana dashboards and Prometheus configuration

## Troubleshooting

### Prometheus not scraping metrics
- Check Prometheus target status: `http://localhost:9090/targets`
- Verify metrics endpoint is accessible: `curl http://localhost:3001/api/v1/health/metrics`
- Check firewall rules

### Grafana not showing data
- Verify Prometheus data source is connected
- Check time range in dashboard
- Verify metric names match Prometheus data

### Alerts not firing
- Check alert rules evaluation in Prometheus UI
- Verify alert thresholds are appropriate
- Check Alertmanager configuration if using