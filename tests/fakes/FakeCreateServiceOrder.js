/*class FakeCreateServiceOrder {
  constructor() {
    this.executeCalled = false;
  }

  async execute() {
    this.executeCalled = true;
  }
}

export default FakeCreateServiceOrder;
*/

class FakeCreateServiceOrder {
  constructor(result = null) {
    this.result = result;
    this.executeCalled = false;
    this.executeInput = null;
  }

  async execute(input) {
    this.executeCalled = true;
    this.executeInput = input;

    return this.result;
  }
}

export default FakeCreateServiceOrder;