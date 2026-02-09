// Custom sign script that skips code signing
// This allows electron-builder to still edit the executable (icon, metadata)
// without requiring a code signing certificate

exports.default = async function(configuration) {
  // Skip signing - no certificate needed
  // The executable will still have the custom icon and metadata applied via rcedit
  return;
}
