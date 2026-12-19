# IP Map

A simple two-page website for voluntarily sharing approximate IP-based location.

- `index.html`: a visitor explicitly clicks to look up their own public IP and create a share link.
- `viewer.html`: displays the approximate area associated with the IP in the link.

## Important privacy notes

This is **not GPS tracking** and cannot reveal an exact live location. IP geolocation can be inaccurate, especially on mobile networks or when using a VPN. The visitor is told that their IP address is included in the share link before they choose to copy it. No visitor location is silently collected or stored by this project.

IP lookup: ipwho.is. Map: Leaflet with OpenStreetMap tiles.

## GitHub Pages

In the repository settings, open **Pages**, choose **Deploy from a branch**, select **main** and **/(root)**, then save. The site will be published at the repository's GitHub Pages URL once the deployment finishes.
