// lucide-react-native ships ESM only, which Jest cannot require; tests never assert icons.
const Icon = () => null;

module.exports = new Proxy(
  {},
  {
    get: () => Icon,
  }
);
