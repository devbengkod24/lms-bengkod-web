import Button from "../../../../../component/general/Button";
import Modal from "../../../../../component/general/Modal";

const ListLearningPathDeleteModal = ({
  isOpen,
  onClose,
  onDelete,
  learningPathName,
}) => {
  return (
    <Modal title="Hapus Learning Path" isOpen={isOpen} onClose={onClose}>
      <div className="mt-4">
        <p className="mb-4 text-sm">
          Anda yakin ingin menghapus learning path <b>{learningPathName}</b>?
        </p>
        <Button
          text="Hapus Learning Path"
          className="w-full"
          onClick={onDelete}
        />
      </div>
    </Modal>
  );
};

export default ListLearningPathDeleteModal;
