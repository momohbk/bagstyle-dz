const generateOrderNumber = () => {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `#BS-${num}`;
};

module.exports = generateOrderNumber;
