/*class FakeMotorRepository {
  async findById(motorId) {
    return {
      id: motorId,
      model: 'Honda Beat'
    };
  }
}

export default FakeMotorRepository;
*/

class FakeMotorRepository {
  constructor(motor = null) {
    this.motor = motor;
  }

  async findById(motorId) {
    return this.motor;
  }
}

export default FakeMotorRepository;